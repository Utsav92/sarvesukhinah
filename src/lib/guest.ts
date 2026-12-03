import crypto from "node:crypto";
import { cookies } from "next/headers";

export const GUEST_COOKIE = "ps_guest";
/** The browser's anonymous cart id, if it has one. */
export async function readGuestId(): Promise<string | null> {
  const v = (await cookies()).get(GUEST_COOKIE)?.value;
  return v && /^[A-Za-z0-9_-]{20,64}$/.test(v) ? v : null;
}
/** The anonymous cart id, creating it (in a server action / route handler only) when missing. */
export async function ensureGuestId(): Promise<string> {
  const existing = await readGuestId();
  if (existing) return existing;
  const id = crypto.randomBytes(24).toString("base64url");
  (await cookies()).set(GUEST_COOKIE, id, { path: "/", maxAge: 60 * 60 * 24 * 30, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return id;
}
