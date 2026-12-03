"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { sha256 } from "@/lib/security/crypto";
import { consumeToken } from "@/lib/security/tokens";
import { validateNewPassword } from "@/lib/security/passwords";
import { hit, clientIp } from "@/lib/security/ratelimit";
import { sendMail, changedMail } from "@/lib/mailer";
import { securityEvent } from "@/lib/security/events";
import { BCRYPT_COST } from "@/lib/auth-flow";

export type ResetState = { error?: string; problems?: string[] };

export async function resetPassword(_: ResetState, fd: FormData): Promise<ResetState> {
  const token = String(fd.get("token") ?? ""), pw = String(fd.get("password") ?? ""), pw2 = String(fd.get("confirm") ?? "");
  const ip = clientIp(await headers());
  if (!(await hit(`reset:ip:${ip}`, 15, 60 * 60_000)).allowed) return { error: "Too many attempts. Please try again later." };
  if (pw !== pw2) return { error: "The two passwords don’t match." };
  // Peek first so a weak password doesn't burn the (single-use) link.
  const t = await db.authToken.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!t || t.kind !== "PASSWORD_RESET" || t.usedAt || t.expiresAt < new Date()) return { error: "This reset link is invalid or has expired. Request a new one." };
  const problems = await validateNewPassword(pw, { email: t.user.email, name: t.user.name ?? undefined });
  if (problems.length) return { problems };
  const userId = await consumeToken(token, "PASSWORD_RESET"); // atomic, single use
  if (!userId) return { error: "This reset link was already used or has expired. Request a new one." };
  await db.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(pw, BCRYPT_COST), passwordChangedAt: new Date(), failedLogins: 0, lockedUntil: null, sessionVersion: { increment: 1 } } }); // revokes every existing session
  await db.authToken.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } });
  await securityEvent("password_reset", userId, ip);
  await sendMail({ to: t.user.email, kind: "password-changed", ...changedMail("Your SarveSukhinah password was just reset, and you were signed out of every device.") });
  redirect("/login?n=reset");
}
