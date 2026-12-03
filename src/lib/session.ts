import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { adminMfaRequired } from "@/lib/security/policy";

export type Role = "CUSTOMER" | "PANDIT" | "ADMIN" | "SUPPORT";

export async function requireRole(...roles: Role[]) {
  await connection();
  const session = await auth();
  if (!session?.user?.id || !session.user.role) redirect("/login");
  if (!roles.includes(session.user.role)) redirect("/forbidden");
  // Admin power requires two-factor authentication.
  if (session.user.role === "ADMIN" && adminMfaRequired() && !session.user.mfa) redirect("/account/security?mfa=required");
  return session.user;
}

/** Any signed-in user, with NO admin-MFA redirect (used by the security page itself so admins can enrol). */
export async function requireUser() {
  await connection();
  const session = await auth();
  if (!session?.user?.id || !session.user.role) redirect("/login");
  return session.user;
}
