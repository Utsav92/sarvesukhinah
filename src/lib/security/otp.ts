import crypto from "node:crypto";
import { db } from "@/lib/db";
import { sha256, safeEqual } from "@/lib/security/crypto";
import { createToken, TTL } from "@/lib/security/tokens";
import { hit } from "@/lib/security/ratelimit";
import { sendMail, otpMail } from "@/lib/mailer";
import { securityEvent } from "@/lib/security/events";

/**
 * First-time sign-in: a 6-digit code emailed to the account's address (for example a Gmail inbox). Until it is entered the
 * account has no session. The code is stored only as a salted hash, works once, expires in 10 minutes and allows 5 tries.
 */
export const OTP_MAX_ATTEMPTS = 5;
const hashCode = (userId: string, code: string) => sha256(`otp:${userId}:${code}`);
export const maskEmail = (e: string) => { const [l, d] = e.split("@"); return `${l.slice(0, 2)}${"•".repeat(Math.max(1, Math.min(l.length - 2, 6)))}@${d}`; };

/** Does this person still have to prove they control their email? Admin/support use two-factor instead. */
export const needsFirstLoginOtp = (u: { role: string; emailVerified: Date | null }) => (u.role === "CUSTOMER" || u.role === "PANDIT") && !u.emailVerified;
export const otpEnabled = () => process.env.REQUIRE_LOGIN_OTP !== "false";

/** Emails a fresh code and returns the opaque handle for the code-entry page. `resend` limits how often a code can be sent. */
export async function startOtp(userId: string, handle?: string): Promise<{ handle: string; sent: boolean }> {
  const user = await db.user.findUniqueOrThrow({ where: { id: userId }, select: { email: true, name: true } });
  const h = handle ?? (await createToken(userId, "OTP_PENDING"));
  if (!(await hit(`otp-send:${userId}`, 3, 10 * 60_000)).allowed) return { handle: h, sent: false };
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await db.$transaction([
    db.authToken.updateMany({ where: { userId, kind: "LOGIN_OTP", usedAt: null }, data: { usedAt: new Date() } }),
    db.authToken.create({ data: { userId, kind: "LOGIN_OTP", tokenHash: hashCode(userId, code), expiresAt: new Date(Date.now() + TTL.LOGIN_OTP) } }),
  ]);
  await sendMail({ to: user.email, kind: "login-otp", ...otpMail(user.name, code) });
  await securityEvent("otp_sent", userId);
  return { handle: h, sent: true };
}

/** Who is waiting to enter a code (the handle is a random secret in the URL; looking it up doesn't consume it). */
export async function pendingUser(handle: string): Promise<{ id: string; email: string } | null> {
  if (!handle || handle.length < 20 || handle.length > 200) return null;
  const t = await db.authToken.findUnique({ where: { tokenHash: sha256(handle) } });
  if (!t || t.kind !== "OTP_PENDING" || t.usedAt || t.expiresAt < new Date()) return null;
  const u = await db.user.findUnique({ where: { id: t.userId }, select: { id: true, email: true, deletedAt: true } });
  return u && !u.deletedAt ? { id: u.id, email: u.email } : null;
}

export type OtpResult = { ok: true; userId: string } | { ok: false; reason: "invalid" | "expired" | "too_many" };
export async function verifyOtp(handle: string, rawCode: string): Promise<OtpResult> {
  const code = rawCode.replace(/\s/g, "");
  const u = await pendingUser(handle);
  if (!u) return { ok: false, reason: "expired" };
  if (!(await hit(`otp-verify:${u.id}`, 10, 15 * 60_000)).allowed) return { ok: false, reason: "too_many" };
  const t = await db.authToken.findFirst({ where: { userId: u.id, kind: "LOGIN_OTP", usedAt: null, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!t) return { ok: false, reason: "expired" };
  if (t.attempts >= OTP_MAX_ATTEMPTS) return { ok: false, reason: "too_many" };
  if (!/^\d{6}$/.test(code) || !safeEqual(t.tokenHash, hashCode(u.id, code))) {
    await db.authToken.update({ where: { id: t.id }, data: { attempts: { increment: 1 }, ...(t.attempts + 1 >= OTP_MAX_ATTEMPTS ? { usedAt: new Date() } : {}) } });
    await securityEvent("otp_failed", u.id);
    return { ok: false, reason: t.attempts + 1 >= OTP_MAX_ATTEMPTS ? "too_many" : "invalid" };
  }
  const used = await db.authToken.updateMany({ where: { id: t.id, usedAt: null }, data: { usedAt: new Date() } }); // single use, race-safe
  if (used.count !== 1) return { ok: false, reason: "expired" };
  await db.authToken.updateMany({ where: { tokenHash: sha256(handle) }, data: { usedAt: new Date() } });
  await db.user.update({ where: { id: u.id }, data: { emailVerified: new Date(), failedLogins: 0, lockedUntil: null } }); // proves control of the inbox
  await securityEvent("email_verified", u.id, undefined, { via: "otp" });
  return { ok: true, userId: u.id };
}
