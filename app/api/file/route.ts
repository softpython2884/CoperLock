import { NextRequest, NextResponse } from "next/server";
import { vaultManager } from "@/lib/vault-manager";
import { db } from "@/lib/db";
import { createEncryptionStream, createDecryptionStream } from "@/lib/crypto";
import fs from "fs-extra";
import path from "path";
import { pipeline } from "stream/promises";
import { Readable } from "stream";
import { randomUUID } from "crypto";

export const dynamic = 'force-dynamic';

// GET: Download File
export async function GET(req: NextRequest) {
    if (!vaultManager.isUnlocked()) return new NextResponse("Locked", { status: 403 });

    const fileId = req.nextUrl.searchParams.get("fileId");
    if (!fileId) return new NextResponse("Missing fileId", { status: 400 });

    try {
        const data = db.getData();
        const fileNode = data.files[fileId];

        if (!fileNode || fileNode.type !== "file") return new NextResponse("Not found", { status: 404 });

        const storagePath = path.join(process.cwd(), "data", "files", fileNode.storageId!);
        if (!fs.existsSync(storagePath)) return new NextResponse("File corrupt on disk", { status: 500 });

        const key = vaultManager.getMasterKey();

        // Read the file header to get IV (first 16 bytes) and Auth Tag (next 16 bytes)
        // NOTE: In our simple `crypto.ts` stream helper, we didn't specify where IV/Tag go.
        // The `encryptBuffer` puts them at the start.
        // But `createEncryptionStream` returned `{ iv, cipher }`.
        // It's up to us to WRITE the IV to the file.

        // Let's assume the storage format is: IV (16) + Content (Encrypted + Tag integrated? GCM stream usually handles tag at end)
        // Actually, Node's GCM stream logic is tricky with `getAuthTag`.
        // The cipher stream emits the encrypted data. The tag is available AFTER final().
        // So usually we append the tag at the end.

        // REVISIT: For simplicity in this prototype, let's use the `encryptBuffer` logic but manual chunking? 
        // No, streams are better.
        // Correct Node GCM Stream flow:
        // 1. Write IV (16 bytes).
        // 2. Pipe Cipher.
        // 3. Append AuthTag (16 bytes) at the end.

        // For GET:
        // 1. Read IV.
        // 2. Read Stream (Length - 32).
        // 3. Read Tag (Last 16).

        // Since this is complex to handle in a single stream pipe for the response, 
        // and standard GCM stream doesn't PREPEND IV automatically.

        // Alternative: Just use the `encryptBuffer` logic if files are < 2GB? 
        // Node Buffer limit is 2GB. 
        // Google Drive alternative implies BIG files.
        // We MUST use streams.

        // Simplified Storage Format for Stream:
        // [IV 16 bytes] [Encrypted Stream] [AuthTag 16 bytes]

        // But reading that back into a browser response stream is hard because we need the Tag to verify?
        // Actually GCM validates *at the end*. If we stream to the user, and the tag is invalid, the user already got the data.
        // This is a known limitation of streaming authenticated encryption.
        // But for a local drive, it's acceptable. If valid fails, we error the stream at the end.

        // Implementation:
        // Since we didn't implement sophisticated container format in `crypto.ts`, let's do it here.

        // Actually, let's just return the Raw Stream and let the Client decrypt?
        // "Google Drive local" -> Browser decrypts?
        // User said "Genre Google Drive". Usually server sends file.
        // Local app: The "Server" is localhost. 
        // It's safer if the Node process handles decryption and serves clear bytes to the browser (over localhost).

        // Let's implement the readout:
        // We need to read the IV (start) and Tag (end).
        // This is hard with a single file stream.
        // We will cheat: Store IV and Tag in the DB Metadata! 
        // Much easier.

        // Wait, DB stores valid metadata. 
        // Let's store `iv` (hex) and `authTag` (hex) in `fileNode`.
        // File on disk is purely the Ciphertext.

        const iv = Buffer.from(fileNode.iv!, 'hex');
        const authTag = Buffer.from(fileNode.authTag!, 'hex');

        const decipher = createDecryptionStream(key, iv, authTag);
        const readStream = fs.createReadStream(storagePath);

        // Verify: GCM stream throws if tag invalid?
        // It emits 'error'.

        // Next.js Response with Stream
        // @ts-ignore
        const stream = readStream.pipe(decipher);

        return new NextResponse(stream as any, {
            headers: {
                "Content-Disposition": `attachment; filename="${fileNode.name}"`,
                "Content-Length": fileNode.size.toString(),
            }
        });

    } catch (e) {
        console.error(e);
        return new NextResponse("Error", { status: 500 });
    }
}

// POST: Upload File
export async function POST(req: NextRequest) {
    if (!vaultManager.isUnlocked()) return new NextResponse("Locked", { status: 403 });

    const searchParams = req.nextUrl.searchParams;
    const spaceId = searchParams.get("spaceId");
    const parentId = searchParams.get("parentId") || null;
    const filename = searchParams.get("filename");

    if (!spaceId || !filename) return new NextResponse("Missing params", { status: 400 });

    try {
        const fileId = randomUUID();
        const storageId = randomUUID();
        const storagePath = path.join(process.cwd(), "data", "files", storageId);

        await fs.ensureDir(path.dirname(storagePath));
        const key = vaultManager.getMasterKey();

        // Stream Setup
        const { iv, cipher } = createEncryptionStream(key);
        const writeStream = fs.createWriteStream(storagePath);

        // Convert Web Stream to Node Stream
        // One way to get size is to count bytes as they pass through.
        let size = 0;
        const bodyStream = Readable.fromWeb(req.body as any);

        bodyStream.on('data', (chunk) => {
            size += chunk.length;
        });

        // Pipeline: Body -> Cipher -> File
        await pipeline(bodyStream, cipher, writeStream);

        // Get Auth Tag
        const authTag = cipher.getAuthTag();

        // Update DB
        db.update((data) => {
            data.files[fileId] = {
                id: fileId,
                parentId,
                name: filename,
                type: "file",
                size,
                mimeType: "application/octet-stream", // Should detect?
                createdAt: Date.now(),
                updatedAt: Date.now(),
                storageId,
                iv: iv.toString('hex'), // Store IV in DB
                authTag: authTag.toString('hex'), // Store Tag in DB
            };
        });

        return NextResponse.json({ success: true, fileId });

    } catch (e) {
        console.error(e);
        return new NextResponse("Upload failed", { status: 500 });
    }
}
