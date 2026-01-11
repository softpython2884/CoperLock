import crypto from "node:crypto";
import argon2 from "argon2";

// Constants
const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16; // 128 bits
const SALT_LENGTH = 16;

/**
 * Derives a strong key from a password using Argon2id.
 * This is a CPU/Memory hard operation to prevent brute-force.
 */
/**
 * Derives a strong key from a password using Argon2id.
 * This is a CPU/Memory hard operation to prevent brute-force.
 */
export async function deriveMasterKey(password: string, salt: Buffer): Promise<Buffer> {
    const key = await argon2.hash(password, {
        type: argon2.argon2id,
        raw: true,
        salt,
        hashLength: KEY_LENGTH,
    });

    return key;
}

export function generateSalt(): Buffer {
    return crypto.randomBytes(SALT_LENGTH);
}

/**
 * Encrypts a buffer.
 * Returns: IV (16) + AuthTag (16) + Ciphertext
 */
export function encryptBuffer(data: Buffer, key: Buffer): Buffer {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

    const encrypted = Buffer.concat([cipher.update(data), cipher.final()]);
    const tag = cipher.getAuthTag();

    return Buffer.concat([iv, tag, encrypted]);
}

/**
 * Decrypts a buffer.
 * Expects: IV (16) + AuthTag (16) + Ciphertext
 */
export function decryptBuffer(encryptedData: Buffer, key: Buffer): Buffer {
    const iv = encryptedData.subarray(0, IV_LENGTH);
    const tag = encryptedData.subarray(IV_LENGTH, IV_LENGTH + 16);
    const text = encryptedData.subarray(IV_LENGTH + 16);

    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(tag);

    return Buffer.concat([decipher.update(text), decipher.final()]);
}

/**
 * Encrypts a stream (for large files).
 * Returns { iv, cipherStream }
 */
export function createEncryptionStream(key: Buffer) {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
    return { iv, cipher };
}

/**
 * Decrypts a stream.
 */
export function createDecryptionStream(key: Buffer, iv: Buffer, authTag: Buffer) {
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);
    return decipher;
}
