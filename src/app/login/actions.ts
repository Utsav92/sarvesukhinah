"use server";
import { headers } from "next/headers";
import { signIn, signOut } from "@/auth";
import { safeNext } from "@/lib/next-url";
import { verifyLogin, createLoginTicket } from "@/lib/auth-flow";
import { clientIp } from "@/lib/security/ratelimit";
import { googleEnabled } from "@/lib/security/policy";

export type LoginState = { error?: string; redirectTo?: string; mfaRequired?: boolean };
const GENERIC = "Incorrect email or password, or the account is temporarily locked.";

export async function login(_: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? ""), password = String(fd.get("password") ?? ""), code = String(fd.get("code") ?? "");
  if (!email || !password || email.length > 254 || password.length > 256) return { error: GENERIC };
  const r = await verifyLogin({ email, password, code: code || undefined, ip: clientIp(await headers()) });
  switch (r.status) {
    case "throttled": return { error: "Too many attempts. Please wait a few minutes and try again." };
    case "mfa_required": return { mfaRequired: true };
    case "mfa_invalid": return { mfaRequired: true, error: "That code didn’t work. Enter the current 6-digit code, or a backup code." };
    case "invalid": return { error: GENERIC };
    case "otp_required": return { redirectTo: `/login/otp?p=${encodeURIComponent(r.handle)}&next=${encodeURIComponent(safeNext(fd.get("next")))}` };
    case "ok": {
      await signIn("credentials", { ticket: await createLoginTicket(r.userId), redirect: false });
      return { redirectTo: safeNext(fd.get("next")) }; // client does a full page load to the destination
    }
  }
}
export async function loginWithGoogle(fd: FormData) {
  if (!googleEnabled()) return;
  await signIn("google", { redirectTo: safeNext(fd.get("next")) });
}
export async function logout() { await signOut({ redirectTo: "/" }); }
