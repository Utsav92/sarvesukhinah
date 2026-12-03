"use server";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { hit, clientIp } from "@/lib/security/ratelimit";
import { sha256 } from "@/lib/security/crypto";
import { createToken } from "@/lib/security/tokens";
import { sendMail, resetMail, appUrl } from "@/lib/mailer";
import { securityEvent } from "@/lib/security/events";

export type ForgotState = { done?: boolean; error?: string };

export async function requestReset(_: ForgotState, fd: FormData): Promise<ForgotState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const ip = clientIp(await headers());
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254) return { error: "Enter a valid email address." };
  const [a, b] = await Promise.all([hit(`forgot:ip:${ip}`, 8, 60 * 60_000), hit(`forgot:acct:${sha256(email)}`, 3, 60 * 60_000)]);
  if (a.allowed && b.allowed) {
    const u = await db.user.findUnique({ where: { email } });
    if (u && !u.deletedAt && u.passwordHash) {
      const token = await createToken(u.id, "PASSWORD_RESET"); // voids any earlier reset link
      await sendMail({ to: email, kind: "reset-password", ...resetMail(`${appUrl()}/reset-password?token=${token}`) });
      await securityEvent("reset_requested", u.id, ip);
    }
  }
  return { done: true }; // identical whether or not the email exists, or the request was rate-limited
}
