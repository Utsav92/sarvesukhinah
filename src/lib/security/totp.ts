import crypto from "node:crypto";

// RFC 4226 (HOTP) / RFC 6238 (TOTP), SHA-1, 6 digits, 30 s: what Google Authenticator, Authy, 1Password etc. use.
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export function base32Encode(buf: Buffer): string {
  let bits = 0, value = 0, out = "";
  for (const b of buf) { value = (value << 8) | b; bits += 8; while (bits >= 5) { out += ALPHABET[(value >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits > 0) out += ALPHABET[(value << (5 - bits)) & 31];
  return out;
}
export function base32Decode(s: string): Buffer {
  const clean = s.replace(/=+$/g, "").replace(/\s+/g, "").toUpperCase();
  let bits = 0, value = 0; const out: number[] = [];
  for (const ch of clean) { const i = ALPHABET.indexOf(ch); if (i < 0) throw new Error("bad base32"); value = (value << 5) | i; bits += 5; if (bits >= 8) { out.push((value >>> (bits - 8)) & 255); bits -= 8; } }
  return Buffer.from(out);
}
export const generateSecret = () => base32Encode(crypto.randomBytes(20));

export function hotp(secret: Buffer, counter: number, digits = 6): string {
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", secret).update(msg).digest();
  const o = h[h.length - 1] & 0xf;
  const code = ((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3];
  return String(code % 10 ** digits).padStart(digits, "0");
}
export const timeStep = (nowMs: number, period = 30) => Math.floor(nowMs / 1000 / period);
export const totp = (secretB32: string, nowMs = Date.now(), digits = 6) => hotp(base32Decode(secretB32), timeStep(nowMs), digits);

/**
 * Accepts the current code and one step either side (clock drift). Returns the matched time-step, or null.
 * `lastStep` rejects replays: a code (or earlier one) that was already used can't be used again.
 */
export function verifyTotp(secretB32: string, code: string, nowMs = Date.now(), lastStep?: number | null): number | null {
  if (!/^\d{6}$/.test(code)) return null;
  const secret = base32Decode(secretB32), now = timeStep(nowMs);
  let hit: number | null = null;
  for (const step of [now - 1, now, now + 1]) { // always check all three: constant work
    const ok = crypto.timingSafeEqual(Buffer.from(hotp(secret, step)), Buffer.from(code));
    if (ok && hit === null) hit = step;
  }
  if (hit === null) return null;
  if (lastStep != null && hit <= lastStep) return null;
  return hit;
}
export const otpauthUrl = (account: string, issuer: string, secret: string) =>
  `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;

/** One-time recovery codes: shown once, stored only as hashes. */
export function newBackupCodes(n = 8): string[] {
  return Array.from({ length: n }, () => { const b = crypto.randomBytes(5).toString("hex"); return `${b.slice(0, 5)}-${b.slice(5)}`; });
}
export const normaliseBackup = (c: string) => c.trim().toLowerCase().replace(/\s+/g, "");
