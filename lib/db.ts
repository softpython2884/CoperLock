import fs from "fs-extra";
import path from "path";
import { encryptBuffer, decryptBuffer } from "./crypto";
import { vaultManager } from "./vault-manager";

const DB_FILE = "vault.meta.enc";

export interface FileNode {
    id: string;
    parentId: string | null; // null for root of space
    name: string;
    type: "file" | "folder";
    size: number;
    mimeType: string;
    createdAt: number;
    updatedAt: number;
    storageId?: string; // UUID on disk
    iv?: string; // Hex IV
    authTag?: string; // Hex Auth Tag
    key?: string; // Encrypted file key (hex) if we use per-file encryption
}

export interface Space {
    id: string;
    name: string;
    maxSize?: number;
    createdAt: number;
    rootId: string; // ID of the root folder
    passwordHash?: string; // Optional Argon2 hash for access control
    salt?: string; // Salt for the password
}

export interface VaultMetadata {
    version: number;
    created: number;
    verifier: string; // Hash of "valid" or similar to verify password correct
    spaces: Record<string, Space>; // Map ID -> Space
    files: Record<string, FileNode>; // Map ID -> FileNode (Flat Map for O(1) access)
}

// Default state for a new vault
export const INITIAL_METADATA: VaultMetadata = {
    version: 1,
    created: Date.now(),
    verifier: "",
    spaces: {},
    files: {},
};

class EncryptedDB {
    private data: VaultMetadata | null = null;
    private dbPath: string;

    constructor() {
        this.dbPath = path.join(process.cwd(), "data", DB_FILE);
    }

    // Called during Setup/Unlock
    public async init(key: Buffer, isNew = false): Promise<void> {
        if (isNew) {
            this.data = JSON.parse(JSON.stringify(INITIAL_METADATA));
            await this.save(key);
        } else {
            await this.load(key);
        }
    }

    private async load(key: Buffer) {
        if (!fs.existsSync(this.dbPath)) {
            throw new Error("Vault not found");
        }
        const fileBuffer = await fs.readFile(this.dbPath);

        // Salt is the first 16 bytes. We already read it in unlockVault, but here we just need to skip it to get to the encrypted payload.
        // Payload: [Salt 16] [IV 16] [Tag 16] [Cipher]
        if (fileBuffer.length < 16 + 16 + 16) throw new Error("Vault file corrupted (too short)");

        const encryptedData = fileBuffer.subarray(16);

        try {
            const decrypted = decryptBuffer(encryptedData, key);
            this.data = JSON.parse(decrypted.toString("utf8"));
        } catch (e) {
            throw new Error("Invalid password or corrupted vault");
        }
    }

    public async save(key: Buffer) {
        if (!this.data) throw new Error("Database not loaded");

        // Serialize
        const json = JSON.stringify(this.data);
        const buffer = Buffer.from(json, "utf8");

        // Encrypt -> [IV] [TAG] [CIPHER]
        const encryptedMain = encryptBuffer(buffer, key);

        // Get Salt to prepend
        const salt = vaultManager.getSalt();

        // Combine: [SALT] + [Encrypted]
        const finalBuffer = Buffer.concat([salt, encryptedMain]);

        // Atomic Write
        await fs.ensureDir(path.dirname(this.dbPath));
        await fs.writeFile(this.dbPath + ".tmp", finalBuffer);
        await fs.rename(this.dbPath + ".tmp", this.dbPath);
    }

    public getData(): VaultMetadata {
        if (!this.data) {
            // Attempt auto-rehydrate logic
            // This is synchronos, but if we are in dev mode, maybe we can recover?
            // Since we use global singleton now, this error should happen less.
            throw new Error("Database not loaded (Please Unlock Vault)");
        }
        return this.data;
    }

    public update(updater: (data: VaultMetadata) => void) {
        if (!this.data) throw new Error("Database not loaded");
        updater(this.data);
        // Auto-save using the VaultManager's key
        try {
            const key = vaultManager.getMasterKey();
            this.save(key).catch(console.error);
        } catch (e) {
            console.error("Failed to auto-save: Value locked?");
        }
    }
}

// Global object cache to persist across hot reloads in dev
const globalForDb = global as unknown as { encryptedDb: EncryptedDB };

export const db = globalForDb.encryptedDb || new EncryptedDB();

if (process.env.NODE_ENV !== "production") globalForDb.encryptedDb = db;
