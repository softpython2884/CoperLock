"use server";

import { deriveMasterKey, generateSalt } from "@/lib/crypto";
import { db } from "@/lib/db";
import { vaultManager } from "@/lib/vault-manager";
import fs from "fs-extra";
import path from "path";

// Helper to check if vault exists on disk
async function vaultExists() {
    const dbPath = path.join(process.cwd(), "data", "vault.meta.enc");
    return await fs.pathExists(dbPath);
}

export async function getVaultStatus() {
    const exists = await vaultExists();
    const unlocked = vaultManager.isUnlocked();
    return {
        isSetup: exists,
        isUnlocked: unlocked,
    };
}

export async function setupVault(password: string) {
    try {
        if (await vaultExists()) {
            return { success: false, error: "Vault already exists" };
        }

        const salt = generateSalt();
        const key = await deriveMasterKey(password, salt);

        // Auto-unlock logic needs to set salt first so DB.save can read it?
        // Actually DB.save uses `vaultManager.getSalt()`.
        // So we MUST unlock BEFORE init(save).

        vaultManager.unlock(key, salt);

        // Initialize DB with this key (it will call save, which reads salt from manager)
        await db.init(key, true);

        return { success: true };
    } catch (error: any) {
        console.error("Setup failed:", error);
        return { success: false, error: error.message };
    }
}

export async function unlockVault(password: string) {
    try {
        // Read Salt from file first
        const dbPath = path.join(process.cwd(), "data", "vault.meta.enc");
        if (!await fs.pathExists(dbPath)) return { success: false, error: "Vault not found" };

        // Read 16 bytes for salt
        const fd = await fs.open(dbPath, 'r');
        const saltBuffer = Buffer.alloc(16);
        await fs.read(fd, saltBuffer, 0, 16, 0);
        await fs.close(fd);

        // Derive Key
        const key = await deriveMasterKey(password, saltBuffer);

        // Unlock Manager
        vaultManager.unlock(key, saltBuffer);

        // Load DB
        await db.init(key, false);

        return { success: true };
    } catch (error: any) {
        console.error("Unlock failed:", error);
        return { success: false, error: "Invalid password or corrupted vault" };
    }
}

export async function lockVault() {
    vaultManager.lock();
    return { success: true };
}
