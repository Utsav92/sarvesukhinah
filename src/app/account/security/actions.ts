"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { signOut } from "@/auth";
import { requireUser } from "@/lib/session";
import { hit, clientIp } from "@/lib/security/ratelimit";
import { encrypt, decrypt, sha256 } from "@/lib/security/crypto";
import { generateSecret, verifyTotp, newBackupCodes } from "@/lib/security/totp";
import { validateNewPassword } from "@/lib/security/passwords";
import { createToken } from "@/lib/security/tokens";
import { sendMail, verifyEmailMail, changedMail, appUrl } from "@/lib/mailer";
import { securityEvent } from "@/lib/security/events";
import { BCRYPT_COST } from "@/lib/auth-flow";

export type SecState = { error?: string; ok?: string; codes?: string[]; problems?: string[] };

/** Re-authentication for sensitive changes: rate-limited password check. */
async function reauth(userId: string, password: string): Promise<boolean> {
  if (!(await hit(`reauth:${userId}`, 8, 15 * 60_000)).allowed) return false;
  const u = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  return !!u?.passwordHash && (await bcrypt.compare(password, u.passwordHash));
}
async function issueBackupCodes(userId: string): Promise<string[]> {
  const codes = newBackupCodes(8);
  await db.$transaction([db.mfaBackupCode.deleteMany({ where: { userId } }), db.mfaBackupCode.createMany({ data: codes.map((c) => ({ userId, codeHash: sha256(c) })) })]);
  return codes; // shown once; only hashes are stored
}

export async function startMfa() {
  const u = await requireUser();
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (!me.mfaEnabled) await db.user.update({ where: { id: u.id }, data: { mfaSecretEnc: encrypt(generateSecret()), mfaLastStep: null } }); // pending until confirmed
  revalidatePath("/account/security");
}

export async function confirmMfa(_: SecState, fd: FormData): Promise<SecState> {
  const u = await requireUser();
  if (!(await hit(`mfa-confirm:${u.id}`, 10, 15 * 60_000)).allowed) return { error: "Too many attempts. Wait a few minutes." };
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (me.mfaEnabled || !me.mfaSecretEnc) return { error: "Start the setup first." };
  const step = verifyTotp(decrypt(me.mfaSecretEnc), String(fd.get("code") ?? "").trim());
  if (step === null) return { error: "That code didn’t match. Check the time on your phone and try the current code." };
  await db.user.update({ where: { id: u.id }, data: { mfaEnabled: true, mfaLastStep: step } });
  const codes = await issueBackupCodes(u.id);
  await securityEvent("mfa_enabled", u.id, clientIp(await headers()));
  await sendMail({ to: me.email, kind: "mfa-enabled", ...changedMail("Two-factor authentication was turned on for your SarveSukhinah account.") });
  // No revalidation here: the panel that shows the one-time backup codes must stay mounted until the user confirms they saved them.
  return { ok: "Two-factor authentication is on.", codes };
}

export async function disableMfa(_: SecState, fd: FormData): Promise<SecState> {
  const u = await requireUser();
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (!me.mfaEnabled || !me.mfaSecretEnc) return { error: "Two-factor isn’t on." };
  if (!(await reauth(u.id, String(fd.get("password") ?? "")))) return { error: "Password incorrect (or too many attempts)." };
  const step = verifyTotp(decrypt(me.mfaSecretEnc), String(fd.get("code") ?? "").trim(), Date.now(), me.mfaLastStep);
  if (step === null) return { error: "Enter the current 6-digit code from your authenticator app." };
  await db.$transaction([db.user.update({ where: { id: u.id }, data: { mfaEnabled: false, mfaSecretEnc: null, mfaLastStep: null, sessionVersion: { increment: 1 } } }), db.mfaBackupCode.deleteMany({ where: { userId: u.id } })]);
  await securityEvent("mfa_disabled", u.id, clientIp(await headers()));
  await sendMail({ to: me.email, kind: "mfa-disabled", ...changedMail("Two-factor authentication was turned OFF for your SarveSukhinah account.") });
  await signOut({ redirectTo: "/login?n=changed" });
  return {};
}

export async function regenerateCodes(_: SecState, fd: FormData): Promise<SecState> {
  const u = await requireUser();
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (!me.mfaEnabled) return { error: "Two-factor isn’t on." };
  if (!(await reauth(u.id, String(fd.get("password") ?? "")))) return { error: "Password incorrect (or too many attempts)." };
  const codes = await issueBackupCodes(u.id);
  await securityEvent("backup_codes_regenerated", u.id, clientIp(await headers()));
  return { ok: "New backup codes created. The old ones no longer work.", codes };
}

export async function changePassword(_: SecState, fd: FormData): Promise<SecState> {
  const u = await requireUser();
  const [cur, pw, pw2] = [String(fd.get("current") ?? ""), String(fd.get("password") ?? ""), String(fd.get("confirm") ?? "")];
  if (pw !== pw2) return { error: "The two new passwords don’t match." };
  if (!(await reauth(u.id, cur))) return { error: "Current password incorrect (or too many attempts)." };
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  const problems = await validateNewPassword(pw, { email: me.email, name: me.name ?? undefined });
  if (problems.length) return { problems };
  await db.user.update({ where: { id: u.id }, data: { passwordHash: await bcrypt.hash(pw, BCRYPT_COST), passwordChangedAt: new Date(), sessionVersion: { increment: 1 } } });
  await securityEvent("password_changed", u.id, clientIp(await headers()));
  await sendMail({ to: me.email, kind: "password-changed", ...changedMail("Your SarveSukhinah password was changed, and every device was signed out.") });
  await signOut({ redirectTo: "/login?n=changed" });
  return {};
}

export async function signOutEverywhere() {
  const u = await requireUser();
  await db.user.update({ where: { id: u.id }, data: { sessionVersion: { increment: 1 } } });
  await securityEvent("signed_out_everywhere", u.id, clientIp(await headers()));
  await signOut({ redirectTo: "/login?n=out" });
}

export async function resendVerification() {
  const u = await requireUser();
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  if (!me.emailVerified && (await hit(`resend-verify:${u.id}`, 3, 60 * 60_000)).allowed) {
    const token = await createToken(u.id, "EMAIL_VERIFY");
    await sendMail({ to: me.email, kind: "verify-email", ...verifyEmailMail(me.name, `${appUrl()}/verify-email?token=${token}`) });
  }
  redirect("/account/security?sent=1");
}
