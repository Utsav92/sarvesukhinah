import { db } from "@/lib/db";
import { randomToken, sha256 } from "@/lib/security/crypto";

export type TokenKind = "EMAIL_VERIFY" | "PASSWORD_RESET" | "LOGIN_TICKET" | "LOGIN_OTP" | "OTP_PENDING";
export const TTL: Record<TokenKind, number> = { EMAIL_VERIFY: 24 * 3_600_000, PASSWORD_RESET: 3_600_000, LOGIN_TICKET: 60_000, LOGIN_OTP: 10 * 60_000, OTP_PENDING: 15 * 60_000 };

/** Creates a token, returning the secret ONCE. Only its SHA-256 is stored. Older unused tokens of the same kind are voided. */
export async function createToken(userId: string, kind: TokenKind): Promise<string> {
  const secret = randomToken(32);
  await db.$transaction([
    db.authToken.updateMany({ where: { userId, kind, usedAt: null }, data: { usedAt: new Date() } }),
    db.authToken.create({ data: { userId, kind, tokenHash: sha256(secret), expiresAt: new Date(Date.now() + TTL[kind]) } }),
  ]);
  return secret;
}

/** Atomically consumes a token (single use). Returns the user id, or null if unknown, expired, used or the wrong kind. */
export async function consumeToken(secret: string, kind: TokenKind): Promise<string | null> {
  if (!secret || secret.length < 20 || secret.length > 200) return null;
  const hash = sha256(secret);
  const t = await db.authToken.findUnique({ where: { tokenHash: hash } });
  if (!t || t.kind !== kind) return null;
  const r = await db.authToken.updateMany({ where: { id: t.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } }); // compare-and-set
  return r.count === 1 ? t.userId : null;
}
export const purgeOldTokens = () => db.authToken.deleteMany({ where: { OR: [{ expiresAt: { lt: new Date(Date.now() - 7 * 86_400_000) } }, { usedAt: { lt: new Date(Date.now() - 7 * 86_400_000) } }] } });
