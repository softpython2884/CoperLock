"use server";

import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { vaultManager } from "@/lib/vault-manager";
import argon2 from "argon2";

export async function verifySpacePassword(spaceId: string, password: string) {
    if (!vaultManager.isUnlocked()) return { success: false, error: "Vault locked" };

    const data = db.getData();
    const space = data.spaces[spaceId];

    if (!space) return { success: false, error: "Space not found" };
    if (!space.passwordHash) return { success: true }; // No password needed

    try {
        const valid = await argon2.verify(space.passwordHash, password);
        if (valid) {
            const cookieStore = await cookies();
            cookieStore.set(`coper_space_${spaceId}`, "unlocked", {
                secure: process.env.NODE_ENV === "production",
                httpOnly: true,
                sameSite: "strict",
                maxAge: 60 * 60 * 24 // 24 hours
            });
            return { success: true };
        }
        return { success: false, error: "Mot de passe incorrect" };
    } catch (e) {
        return { success: false, error: "Verification error" };
    }
}
