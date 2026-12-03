// Uploads the files of APPROVED MediaAsset rows (only those; never verification documents or reports) from ./private-uploads
// to the configured store, then reads each back. Safe to re-run. Usage:
//   STORAGE_DRIVER=vercel-blob BLOB_READ_WRITE_TOKEN=… npx tsx scripts/upload-approved-media.mts
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { putObject, getObject, driverName } from "../src/lib/storage";
if (driverName() === "local") { console.error("Set STORAGE_DRIVER=vercel-blob (or s3) first."); process.exit(1); }
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const rows = await db.mediaAsset.findMany({ where: { approval: "APPROVED" }, select: { url: true, mime: true } });
let ok = 0, bad = 0, missing = 0, i = 0;
async function worker() {
  while (i < rows.length) {
    const r = rows[i++];
    try {
      // Hobby Blob storage is capped at 1 GB, so the full-size PNG (~2 MB each) is replaced by its 1600px WebP rendition under the
      // same key (row mime becomes image/webp via export-content); the 800/1600 renditions are uploaded as they are.
      const root = path.join(process.cwd(), "private-uploads");
      const bytes = await fs.readFile(path.join(root, `${r.url}.1600.webp`));
      for (const w of [800, 1600]) await putObject(`${r.url}.${w}.webp`, await fs.readFile(path.join(root, `${r.url}.${w}.webp`)), "image/webp");
      await putObject(r.url, bytes, "image/webp");
      let back: Buffer | null = null;
      for (let t = 0; t < 6 && !back; t++) { try { back = await getObject(r.url); } catch (e) { if (t === 5) throw e; await new Promise((ok) => setTimeout(ok, 1500 * (t + 1))); } }
      if (back?.equals(bytes)) ok++; else { bad++; console.error("MISMATCH", r.url); }
    } catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") missing++; else { bad++; console.error("FAIL", r.url, (e as Error).message); } }
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
console.log(`approved media: ${rows.length}; uploaded+verified ${ok}; missing locally ${missing}; failed ${bad}`);
await db.$disconnect();
if (bad) process.exit(2);
