import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import type { Provider } from "next-auth/providers";
import { db } from "@/lib/db";
import { consumeLoginTicket } from "@/lib/auth-flow";
import { securityEvent } from "@/lib/security/events";
import { needsFirstLoginOtp, otpEnabled, startOtp } from "@/lib/security/otp";

declare module "next-auth" {
  interface Session { user: { id: string; role: "CUSTOMER" | "PANDIT" | "ADMIN" | "SUPPORT"; name?: string | null; email?: string | null; mfa: boolean; verified: boolean } }
}

const providers: Provider[] = [
  // The ONLY credential Auth.js accepts is a short-lived, single-use ticket minted by our login action AFTER it has
  // checked rate limits, lockout and (if enabled) the second factor. Posting an email+password straight to Auth.js's
  // public endpoint therefore can't bypass any of that.
  Credentials({
    credentials: { ticket: {} },
    async authorize(raw) {
      const userId = await consumeLoginTicket(String(raw?.ticket ?? ""));
      if (!userId) return null;
      const u = await db.user.findUnique({ where: { id: userId } });
      if (!u || u.deletedAt) return null;
      return { id: u.id, email: u.email, name: u.name };
    },
  }),
];
// Google is enabled only when credentials are configured.
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) providers.push(Google);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider === "google") {
        if (!profile?.email || !profile.email_verified) return false; // only Google-verified emails
        const email = profile.email.toLowerCase();
        const existing = await db.user.findUnique({ where: { email } });
        if (existing?.deletedAt) return false;
        const u = await db.user.upsert({ where: { email }, update: {}, create: { email, name: profile.name ?? null, role: "CUSTOMER" } });
        user.id = u.id;
        // First sign-in: Google proved the address, but we still email a one-time code to that inbox before opening a session.
        if (otpEnabled() && needsFirstLoginOtp(u)) {
          const { handle } = await startOtp(u.id);
          return `/login/otp?p=${encodeURIComponent(handle)}&next=${encodeURIComponent("/account")}`;
        }
        await securityEvent("login_google", u.id);
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) token.sub = user.id;
      if (!token.sub) return token;
      // Re-read from the database on every request so removals, role changes, password changes and
      // "sign out everywhere" take effect immediately.
      const u = await db.user.findUnique({ where: { id: token.sub }, select: { role: true, deletedAt: true, sessionVersion: true, mfaEnabled: true, emailVerified: true } });
      if (!u || u.deletedAt) { token.role = null; return token; }
      if (user?.id) token.sv = u.sessionVersion;                         // fresh sign-in: remember the current version
      else if (token.sv !== u.sessionVersion) { token.role = null; return token; } // revoked
      token.role = u.role; token.mfa = u.mfaEnabled; token.verified = !!u.emailVerified;
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.sub as string;
      session.user.role = token.role as "CUSTOMER" | "PANDIT" | "ADMIN" | "SUPPORT";
      session.user.mfa = !!token.mfa; session.user.verified = !!token.verified;
      return session;
    },
  },
});
