import crypto from "node:crypto";

export const sha256 = (s: string) => crypto.createHash("sha256").update(s).digest("hex");
export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString("base64url");
export function safeEqual(a: string, b: string): boolean {
  const A = Buffer.from(a), B = Buffer.from(b);
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}

/** AES-256-GCM key: MFA_ENCRYPTION_KEY if set (32+ chars), else derived from AUTH_SECRET. Rotate by re-enrolling. */
function key(): Buffer {
  const raw = process.env.MFA_ENCRYPTION_KEY || process.env.AUTH_SECRET;
  if (!raw || raw.length < 16) throw new Error("AUTH_SECRET (or MFA_ENCRYPTION_KEY) must be set");
  return Buffer.from(crypto.hkdfSync("sha256", raw, "panditseva-mfa", "aes-256-gcm", 32));
}
export function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), enc].map((b) => b.toString("base64url")).join(".");
}
export function decrypt(blob: string): string {
  const [iv, tag, enc] = blob.split(".").map((p) => Buffer.from(p, "base64url"));
  const d = crypto.createDecipheriv("aes-256-gcm", key(), iv); d.setAuthTag(tag);
  return Buffer.concat([d.update(enc), d.final()]).toString("utf8"); // throws if tampered
}
