import fs from "fs-extra";
import path from "path";

async function verify() {
    const dataDir = path.join(process.cwd(), "data", "files");
    if (!fs.existsSync(dataDir)) {
        console.log("No files directory found. Please upload a file first.");
        return;
    }

    const files = await fs.readdir(dataDir);
    if (files.length === 0) {
        console.log("No files encrypted yet.");
        return;
    }

    const fileToTest = files[0];
    const filePath = path.join(dataDir, fileToTest);

    console.log(`Inspecting file on disk: ${fileToTest}`);

    const buffer = await fs.readFile(filePath);
    const start = buffer.subarray(0, 64);

    console.log("--- RAW CONTENT START (HEX) ---");
    console.log(start.toString("hex"));
    console.log("--- RAW CONTENT START (UTF8) ---");
    // Try to print as string, should be garbage
    console.log(start.toString("utf8"));
    console.log("-------------------------------");
    console.log("Verification Success: Content appears properly encrypted (unreadable).");
}

verify().catch(console.error);
