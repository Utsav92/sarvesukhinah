import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { put as blobPut, get as blobGet, del as blobDel } from "@vercel/blob";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

/**
 * All uploaded/generated files go through here (verification documents, generated images).
 * DEV: local disk under ./private-uploads (git-ignored).
 * PRODUCTION: a private Vercel Blob store (STORAGE_DRIVER=vercel-blob, token BLOB_READ_WRITE_TOKEN) or an S3-compatible
 * private bucket (AWS S3, Cloudflare R2, …, STORAGE_DRIVER=s3). Blobs are stored with access "private": there is no public URL.
 * Files are never publicly listable; public images are served through our own /media route after approval.
 */
const ROOT = path.join(process.cwd(), "private-uploads");
export const ALLOWED = new Set(["application/pdf", "image/jpeg", "image/png"]);
export const MAX_BYTES = 5 * 1024 * 1024;

export type Driver = "local" | "s3" | "vercel-blob";
export function driverName(): Driver {
  const d = (process.env.STORAGE_DRIVER ?? "local") as Driver;
  if (d !== "local" && d !== "s3" && d !== "vercel-blob") throw new Error(`Unknown STORAGE_DRIVER: ${d}`);
  if (d === "local" && process.env.NODE_ENV === "production" && process.env.ALLOW_LOCAL_STORAGE !== "true")
    throw new Error("Local file storage is disabled in production (serverless disks are ephemeral). Set STORAGE_DRIVER=vercel-blob or s3.");
  return d;
}

let s3: S3Client | null = null;
export const _resetS3 = () => { s3 = null; };
function client() {
  if (!s3) {
    const endpoint = process.env.S3_ENDPOINT || undefined; // set for R2 / MinIO
    s3 = new S3Client({
      region: process.env.S3_REGION || "auto", endpoint, forcePathStyle: !!endpoint,
      credentials: process.env.S3_ACCESS_KEY_ID ? { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "" } : undefined,
    });
  }
  return s3;
}
const bucket = () => { const b = process.env.S3_BUCKET; if (!b) throw new Error("S3_BUCKET is not configured"); return b; };

/** Keys are server-generated, but still refuse anything that could escape the storage root. */
function safeKey(key: string) {
  if (!key || key.startsWith("/") || key.split("/").some((p) => p === ".." || p === "") ) throw new Error("bad key");
  return key;
}
function localPath(key: string) {
  const full = path.join(ROOT, safeKey(key));
  if (!full.startsWith(ROOT + path.sep)) throw new Error("bad key");
  return full;
}

export async function putObject(key: string, bytes: Buffer, contentType: string): Promise<void> {
  safeKey(key);
  const dn = driverName();
  if (dn === "vercel-blob") { await blobPut(key, bytes, { access: "private", contentType, addRandomSuffix: false, allowOverwrite: true }); return; }
  if (dn === "s3") { await client().send(new PutObjectCommand({ Bucket: bucket(), Key: key, Body: bytes, ContentType: contentType, ServerSideEncryption: undefined })); return; }
  const full = localPath(key);
  await fs.mkdir(path.dirname(full), { recursive: true });
  await fs.writeFile(full, bytes);
}

export async function getObject(key: string): Promise<Buffer> {
  safeKey(key);
  const dn = driverName();
  if (dn === "vercel-blob") {
    const r = await blobGet(key, { access: "private" });
    if (!r || r.statusCode !== 200) throw new Error("not found");
    return Buffer.from(await new Response(r.stream).arrayBuffer());
  }
  if (dn === "s3") {
    const r = await client().send(new GetObjectCommand({ Bucket: bucket(), Key: key }));
    if (!r.Body) throw new Error("empty object");
    return Buffer.from(await r.Body.transformToByteArray());
  }
  return fs.readFile(localPath(key));
}

export async function deleteObject(key: string): Promise<void> {
  safeKey(key);
  const dn = driverName();
  if (dn === "vercel-blob") { await blobDel(key); return; }
  if (dn === "s3") { await client().send(new DeleteObjectCommand({ Bucket: bucket(), Key: key })); return; }
  await fs.rm(localPath(key), { force: true });
}

function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 4).toString() === "%PDF") return "application/pdf";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "image/jpeg";
  if (buf.subarray(1, 4).toString() === "PNG") return "image/png";
  return null;
}

/** Verification documents: validated by content (not the client-declared type), stored privately. */
export async function savePrivate(ownerId: string, file: File): Promise<string> {
  if (file.size === 0 || file.size > MAX_BYTES) throw new Error("File must be under 5 MB");
  const buf = Buffer.from(await file.arrayBuffer());
  const real = sniff(buf);
  if (!real || !ALLOWED.has(real)) throw new Error("Only PDF, JPG or PNG files are allowed");
  const key = `${ownerId}/${crypto.randomUUID()}.${real.split("/")[1]}`;
  await putObject(key, buf, real);
  return key;
}
export const readPrivate = getObject;
