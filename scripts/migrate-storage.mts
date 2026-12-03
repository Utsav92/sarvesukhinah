// Uploads everything under ./private-uploads to the configured store (Vercel Blob or S3-compatible bucket), keeping the same keys,
// then verifies each object by reading it back. Safe to re-run. Usage:
//   STORAGE_DRIVER=s3 S3_BUCKET=... S3_ENDPOINT=... S3_ACCESS_KEY_ID=... S3_SECRET_ACCESS_KEY=... npx tsx scripts/migrate-storage.mts [--dry-run]
import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import { putObject, getObject, driverName } from "../src/lib/storage";

if (driverName() === "local") { console.error("Set STORAGE_DRIVER=vercel-blob (with BLOB_READ_WRITE_TOKEN) or s3 (with the S3_* variables) first."); process.exit(1); }
const dry = process.argv.includes("--dry-run");
const ROOT = path.join(process.cwd(), "private-uploads");
const mime = (f: string) => (f.endsWith(".png") ? "image/png" : f.endsWith(".webp") ? "image/webp" : f.endsWith(".pdf") ? "application/pdf" : f.match(/\.jpe?g$/) ? "image/jpeg" : "application/octet-stream");
async function* walk(d: string): AsyncGenerator<string> { for (const e of await fs.readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) yield* walk(p); else yield p; } }

let ok = 0, bad = 0;
for await (const f of walk(ROOT)) {
  const key = path.relative(ROOT, f).split(path.sep).join("/");
  const bytes = await fs.readFile(f);
  if (dry) { console.log("would upload", key, bytes.length); continue; }
  await putObject(key, bytes, mime(key));
  const back = await getObject(key);
  if (back.equals(bytes)) ok++; else { bad++; console.error("MISMATCH", key); }
}
console.log(dry ? "dry run complete" : `uploaded and verified ${ok} objects, ${bad} mismatches`);
if (bad) process.exit(2);
