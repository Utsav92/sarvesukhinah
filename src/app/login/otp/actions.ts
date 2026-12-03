"use server";
import { headers } from "next/headers";
import { signIn } from "@/auth";
import { safeNext } from "@/lib/next-url";
import { createLoginTicket } from "@/lib/auth-flow";
import { verifyOtp, startOtp, pendingUser } from "@/lib/security/otp";
import { securityEvent } from "@/lib/security/events";
import { clientIp } from "@/lib/security/ratelimit";

export type OtpState = { error?: string; info?: string; redirectTo?: string };

export async function submitOtp(_: OtpState, fd: FormData): Promise<OtpState> {
  const handle = String(fd.get("p") ?? "");
  const r = await verifyOtp(handle, String(fd.get("code") ?? ""));
  if (!r.ok) return { error: r.reason === "invalid" ? "That code isn’t right. Check the latest email and try again." : r.reason === "too_many" ? "Too many wrong attempts. Request a new code." : "That code has expired. Request a new one." };
  await securityEvent("login", r.userId, clientIp(await headers()), { via: "otp" });
  await signIn("credentials", { ticket: await createLoginTicket(r.userId), redirect: false });
  return { redirectTo: safeNext(fd.get("next")) };
}

export async function resendOtp(_: OtpState, fd: FormData): Promise<OtpState> {
  const handle = String(fd.get("p") ?? "");
  const u = await pendingUser(handle);
  if (!u) return { error: "This sign-in has expired. Please start again." };
  const r = await startOtp(u.id, handle);
  return r.sent ? { info: "A new code is on its way. It can take a minute to arrive." } : { error: "You’ve requested several codes already. Please wait a few minutes." };
}
