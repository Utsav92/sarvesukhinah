"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validation";
import { hit, clientIp } from "@/lib/security/ratelimit";
import { sha256 } from "@/lib/security/crypto";
import { validateNewPassword } from "@/lib/security/passwords";
import { createToken } from "@/lib/security/tokens";
import { sendMail, verifyEmailMail, changedMail, appUrl } from "@/lib/mailer";
import { securityEvent } from "@/lib/security/events";
import { safeNext } from "@/lib/next-url";
import { BCRYPT_COST } from "@/lib/auth-flow";

export type FormState = { error?: string; fieldErrors?: Record<string, string[]>; redirectTo?: string };

export async function register(_: FormState, fd: FormData): Promise<FormState> {
  if (process.env.SIGN_UP_OPEN !== "true") return { error: "New accounts are not open. Please call Shri Janak Pandya." };
  const ip = clientIp(await headers());
  if (!(await hit(`register:ip:${ip}`, Number(process.env.REGISTER_IP_LIMIT ?? 8), 60 * 60_000)).allowed) return { error: "Too many attempts. Please try again later." };
  const done = () => redirect(`/login?n=registered${fd.get("next") ? `&next=${encodeURIComponent(safeNext(fd.get("next")))}` : ""}`);
  if (String(fd.get("website") ?? "")) return done(); // honeypot: bots fill hidden fields; pretend success

  const parsed = registerSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const { name, email, password, phone, marketing } = parsed.data;
  const problems = await validateNewPassword(password, { email, name });
  if (problems.length) return { fieldErrors: { password: problems } };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    // Same response as a brand-new signup, so this form can't be used to discover who has an account.
    if ((await hit(`exists-mail:${sha256(email)}`, 2, 60 * 60_000)).allowed)
      await sendMail({ to: email, kind: "account-exists", ...changedMail(`Someone tried to create a SarveSukhinah account with this email address, but you already have one. If it was you, just sign in (or reset your password at ${appUrl()}/forgot-password).`) });
    return done();
  }
  const u = await db.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, BCRYPT_COST), role: "CUSTOMER", phone, marketingOptOut: marketing !== "on", passwordChangedAt: new Date() } }); // ADMIN can never be self-assigned
  await securityEvent("registered", u.id, ip);
  const token = await createToken(u.id, "EMAIL_VERIFY");
  await sendMail({ to: email, kind: "verify-email", ...verifyEmailMail(name, `${appUrl()}/verify-email?token=${token}`) });
  return done();
}
