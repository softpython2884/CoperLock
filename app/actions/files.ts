"use server";

import { db, Space } from "@/lib/db";
import { vaultManager } from "@/lib/vault-manager";
import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";

function checkAuth() {
    if (!vaultManager.isUnlocked()) throw new Error("Vault is locked");
}

export async function listSpaces() {
    checkAuth();
    const data = db.getData();
    return Object.values(data.spaces);
}

export async function createSpace(name: string, password?: string) {
    checkAuth();
    const spaceId = randomUUID();
    const rootId = randomUUID(); // Root folder for this space

    let passwordHash = undefined;
    let salt = undefined;

    if (password) {
        // We use the same Argon2 but with a new random salt
        // Wait, 'deriveMasterKey' returns Buffer. We want string hash for storage?
        // Actually, for Access Control, we can just store the Argon2 string (which includes parameters).
        // BUT our `deriveMasterKey` returns Raw Buffer.
        // Let's use `argon2.hash` directly here, standard PHC string.
        const argon2 = require("argon2");
        passwordHash = await argon2.hash(password, { type: argon2.argon2id });
        // argon2 hash string includes salt
    }

    db.update(data => {
        // Create Root Folder
        data.files[rootId] = {
            id: rootId,
            parentId: null,
            name: "ROOT", // Virtual Internal Name
            type: "folder",
            size: 0,
            mimeType: "folder",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            storageId: "virtual"
        };

        data.spaces[spaceId] = {
            id: spaceId,
            name,
            createdAt: Date.now(),
            rootId,
            passwordHash // Stored if present
        };
    });

    revalidatePath("/dashboard");
    return { success: true, spaceId };
}

export async function listFiles(parentId: string) {
    checkAuth();
    const data = db.getData();
    const files = Object.values(data.files).filter(f => f.parentId === parentId);
    return { success: true, files };
}

export async function createFolder(parentId: string, name: string) {
    checkAuth();
    const folderId = randomUUID();

    db.update(data => {
        data.files[folderId] = {
            id: folderId,
            parentId,
            name,
            type: "folder",
            size: 0,
            mimeType: "folder",
            createdAt: Date.now(),
            updatedAt: Date.now(),
            storageId: "virtual"
        };
    });

    revalidatePath("/dashboard"); // Need to revalidate the view
    return { success: true, folderId };
}

export async function deleteItem(id: string) {
    checkAuth();

    db.update(data => {
        const item = data.files[id];
        if (!item) return;

        const deleteRecursive = (itemId: string) => {
            const children = Object.values(data.files).filter(f => f.parentId === itemId);
            children.forEach(child => deleteRecursive(child.id));
            delete data.files[itemId];
        };

        deleteRecursive(id);
    });

    revalidatePath("/dashboard");
    return { success: true };
}
