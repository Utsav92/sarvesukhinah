import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { sha256, decrypt, safeEqual } from "@/lib/security/crypto";
import { verifyTotp, normaliseBackup } from "@/lib/security/totp";
import { hit } from "@/lib/security/ratelimit";
import { createToken, consumeToken } from "@/lib/security/tokens";
import { securityEvent } from "@/lib/security/events";
import { needsFirstLoginOtp, otpEnabled, startOtp } from "@/lib/security/otp";

export const BCRYPT_COST = 12;
export const MAX_FAILS = 5, LOCK_BASE_MS = 15 * 60_000, LOCK_MAX_MS = 24 * 3_600_000;
// Compared against when the account doesn't exist, so response time doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password-for-timing", BCRYPT_COST);

export type LoginResult =
  | { status: "ok"; userId: string }
  | { status: "otp_required"; handle: string; userId: string } // first sign-in: a code was emailed
  | { status: "invalid" }      // wrong email/password, OR account temporarily locked: deliberately indistinguishable
  | { status: "throttled" }
  | { status: "mfa_required" } // only ever returned AFTER the password was correct
  | { status: "mfa_invalid" };

export const lockDuration = (fails: number) => Math.min(LOCK_BASE_MS * 2 ** Math.max(0, Math.min(fails - MAX_FAILS, 10)), LOCK_MAX_MS);

async function registerFailure(userId: string, ip: string, why: string) {
  const u = await db.user.update({ where: { id: userId }, data: { failedLogins: { increment: 1 } }, select: { failedLogins: true } });
  if (u.failedLogins >= MAX_FAILS) {
    const ms = lockDuration(u.failedLogins);
    await db.user.update({ where: { id: userId }, data: { lockedUntil: new Date(Date.now() + ms) } });
    await securityEvent("locked", userId, ip, { failures: u.failedLogins, minutes: Math.round(ms / 60_000) });
  } else await securityEvent("login_failed", userId, ip, { why });
}

async function checkSecondFactor(user: { id: string; mfaSecretEnc: string | null; mfaLastStep: number | null }, code: string): Promise<boolean> {
  const c = code.trim();
  if (/^\d{6}$/.test(c) && user.mfaSecretEnc) {
    const step = verifyTotp(decrypt(user.mfaSecretEnc), c, Date.now(), user.mfaLastStep);
    if (step === null) return false;
    // compare-and-set so two concurrent submissions of the same code can't both succeed
    const r = await db.user.updateMany({ where: { id: user.id, OR: [{ mfaLastStep: null }, { mfaLastStep: { lt: step } }] }, data: { mfaLastStep: step } });
    return r.count === 1;
  }
  const norm = normaliseBackup(c);
  if (!/^[0-9a-f]{5}-?[0-9a-f]{5}$/.test(norm)) return false;
  const want = sha256(norm.includes("-") ? norm : `${norm.slice(0, 5)}-${norm.slice(5)}`);
  const rows = await db.mfaBackupCode.findMany({ where: { userId: user.id, usedAt: null } });
  const match = rows.find((r) => safeEqual(r.codeHash, want));
  if (!match) return false;
  return (await db.mfaBackupCode.updateMany({ where: { id: match.id, usedAt: null }, data: { usedAt: new Date() } })).count === 1; // single use
}

export async function verifyLogin(i: { email: string; password: string; code?: string; ip: string }): Promise<LoginResult> {
  const email = i.email.trim().toLowerCase();
  const [byIp, byAcct] = await Promise.all([hit(`login:ip:${i.ip}`, Number(process.env.LOGIN_IP_LIMIT ?? 40), 15 * 60_000), hit(`login:acct:${sha256(email)}`, 12, 15 * 60_000)]);
  if (!byIp.allowed || !byAcct.allowed) { await securityEvent("login_throttled", null, i.ip); return { status: "throttled" }; }

  const user = await db.user.findUnique({ where: { email } });
  const live = !!user && !user.deletedAt && !!user.passwordHash;
  const okPw = await bcrypt.compare(i.password, live ? user!.passwordHash! : DUMMY_HASH); // always runs: constant-ish time
  if (!live || !okPw) { if (live) await registerFailure(user!.id, i.ip, "bad_password"); return { status: "invalid" }; }
  if (user!.lockedUntil && user!.lockedUntil > new Date()) { await securityEvent("login_blocked_locked", user!.id, i.ip); return { status: "invalid" }; }

  if (user!.mfaEnabled) {
    if (!i.code?.trim()) return { status: "mfa_required" };
    if (!(await checkSecondFactor(user!, i.code))) { await registerFailure(user!.id, i.ip, "bad_mfa"); return { status: "mfa_invalid" }; }
  }
  await db.user.update({ where: { id: user!.id }, data: { failedLogins: 0, lockedUntil: null } });
  // First sign-in: they must also enter the code emailed to them (proves they own the inbox) before any session exists.
  if (otpEnabled() && needsFirstLoginOtp(user!)) { const { handle } = await startOtp(user!.id); return { status: "otp_required", handle, userId: user!.id }; }
  await securityEvent("login", user!.id, i.ip, { mfa: user!.mfaEnabled });
  return { status: "ok", userId: user!.id };
}

/** Auth.js accepts ONLY these one-time tickets, so its public endpoint can't be used to bypass lockout or two-factor. */
export const createLoginTicket = (userId: string) => createToken(userId, "LOGIN_TICKET");
export const consumeLoginTicket = (ticket: string) => consumeToken(ticket, "LOGIN_TICKET");
