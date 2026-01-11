// This singleton manages the in-memory state of the vault.
// It holds the decrypted MasterKey while the app is running.

type VaultState = {
    isUnlocked: boolean;
    masterKey: Buffer | null;
    config: {
        maxSpaces: number;
        vaultPath: string;
    } | null;
};

// Global object cache to persist across hot reloads in dev
const globalForVault = global as unknown as { vaultManager: VaultManager };

class VaultManager {
    private state: VaultState & { salt: Buffer | null } = {
        isUnlocked: false,
        masterKey: null,
        salt: null,
        config: null,
    };

    public isUnlocked() {
        return this.state.isUnlocked;
    }

    public unlock(key: Buffer, salt: Buffer) {
        this.state.masterKey = key;
        this.state.salt = salt;
        this.state.isUnlocked = true;
        console.log("[VaultManager] Vault Unlocked");
    }

    public lock() {
        this.state.masterKey = null; // Clear from memory
        this.state.salt = null;
        this.state.isUnlocked = false;
        if (global.gc) global.gc(); // Hint GC to clean up
    }

    public getMasterKey(): Buffer {
        if (!this.state.masterKey) {
            throw new Error("Vault is locked");
        }
        return this.state.masterKey;
    }

    public getSalt(): Buffer {
        if (!this.state.salt) {
            throw new Error("Vault locked or no salt");
        }
        return this.state.salt;
    }
}

export const vaultManager = globalForVault.vaultManager || new VaultManager();

if (process.env.NODE_ENV !== "production") globalForVault.vaultManager = vaultManager;
