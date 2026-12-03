import nodemailer from "nodemailer";
import { db } from "@/lib/db";

export type MailKind = "marketing" | "login-otp" | "verify-email" | "reset-password" | "password-changed" | "account-exists" | "mfa-enabled" | "mfa-disabled" | "balance-request" | "other";
export const appUrl = () => (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");

/**
 * Sends via Resend when RESEND_API_KEY is set. Otherwise messages go to the dev inbox (DB table, viewable at
 * /dev/outbox when ALLOW_DEV_OUTBOX=true). In production without a provider nothing is delivered and the failure is recorded.
 * Message bodies can contain secret links, so they are only kept in full for the dev inbox.
 */
export async function sendMail(m: { to: string; subject: string; text: string; kind: MailKind }): Promise<void> {
  // SMTP first (e.g. Gmail: smtp.gmail.com, port 465, a Google "app password"), then Resend, then the dev inbox.
  if (process.env.SMTP_HOST) {
    const from = process.env.EMAIL_FROM ?? `SarveSukhinah <${process.env.SMTP_USER ?? "no-reply@localhost"}>`;
    try {
      const port = Number(process.env.SMTP_PORT ?? 465);
      const tx = nodemailer.createTransport({ host: process.env.SMTP_HOST, port, secure: port === 465, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" } : undefined, connectionTimeout: 10_000, socketTimeout: 15_000 });
      await tx.sendMail({ from, to: m.to, subject: m.subject, text: m.text });
      await db.emailMessage.create({ data: { to: m.to, subject: m.subject, body: "[not stored]", kind: m.kind, provider: "smtp", status: "sent" } });
    } catch (e) {
      console.error("SMTP send failed:", e instanceof Error ? e.message : e);
      await db.emailMessage.create({ data: { to: m.to, subject: m.subject, body: "[not stored]", kind: m.kind, provider: "smtp", status: "failed", error: e instanceof Error ? e.message.slice(0, 200) : "error" } });
    }
    return;
  }
  const key = process.env.RESEND_API_KEY;
  if (key) {
    const from = process.env.EMAIL_FROM ?? "SarveSukhinah <onboarding@resend.dev>";
    try {
      const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: m.to, subject: m.subject, text: m.text }), signal: AbortSignal.timeout(10_000) });
      await db.emailMessage.create({ data: { to: m.to, subject: m.subject, body: "[not stored]", kind: m.kind, provider: "resend", status: r.ok ? "sent" : "failed", error: r.ok ? null : `HTTP ${r.status}` } });
    } catch (e) {
      await db.emailMessage.create({ data: { to: m.to, subject: m.subject, body: "[not stored]", kind: m.kind, provider: "resend", status: "failed", error: e instanceof Error ? e.message.slice(0, 200) : "error" } });
    }
    return;
  }
  const devOk = process.env.NODE_ENV !== "production" || process.env.ALLOW_DEV_OUTBOX === "true";
  if (!devOk) {
    console.error("EMAIL NOT SENT: no email provider configured (set RESEND_API_KEY).", m.kind);
    await db.emailMessage.create({ data: { to: m.to, subject: m.subject, body: "[not stored]", kind: m.kind, provider: "none", status: "failed", error: "no email provider configured" } });
    return;
  }
  await db.emailMessage.create({ data: { to: m.to, subject: m.subject, body: m.text, kind: m.kind, provider: "dev-outbox", status: "sent" } });
}

export const verifyEmailMail = (name: string | null, link: string) => ({ subject: "Confirm your SarveSukhinah email", text: `Namaste${name ? ` ${name}` : ""},\n\nPlease confirm your email address to finish setting up your SarveSukhinah account:\n\n${link}\n\nThis link works once and expires in 24 hours. If you didn’t create an account, you can ignore this email.` });
export const resetMail = (link: string) => ({ subject: "Reset your SarveSukhinah password", text: `We received a request to reset your SarveSukhinah password.\n\n${link}\n\nThis link works once and expires in 1 hour. If you didn’t ask for this, ignore this email: your password hasn’t changed.` });
export const changedMail = (what: string) => ({ subject: "Your SarveSukhinah account security changed", text: `${what}\n\nIf this wasn’t you, reset your password immediately at ${appUrl()}/forgot-password and contact support.` });

export const otpMail = (name: string | null, code: string) => ({ subject: `${code} is your SarveSukhinah sign-in code`, text: `Namaste${name ? ` ${name}` : ""},\n\nYour one-time code to finish signing in to SarveSukhinah is:\n\n    ${code}\n\nIt works once and expires in 10 minutes. Never share it with anyone; SarveSukhinah will never ask you for it. If you didn’t try to sign in, you can ignore this email.` });
