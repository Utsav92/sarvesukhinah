import { Suspense } from "react";
import QRCode from "qrcode";
import { requireUser } from "@/lib/session";
import { db } from "@/lib/db";
import { decrypt } from "@/lib/security/crypto";
import { otpauthUrl } from "@/lib/security/totp";
import { adminMfaRequired, googleEnabled } from "@/lib/security/policy";
import { startMfa, signOutEverywhere, resendVerification } from "./actions";
import { ConfirmMfa, DisableMfa, Regenerate, ChangePassword } from "./panels";
import { fmtDate } from "@/lib/ui";

const LABELS: Record<string, string> = { login: "Signed in", login_failed: "Failed sign-in attempt", locked: "Account temporarily locked", login_throttled: "Too many sign-in attempts blocked", password_changed: "Password changed", password_reset: "Password reset", reset_requested: "Password reset requested", mfa_enabled: "Two-factor turned on", mfa_disabled: "Two-factor turned off", signed_out_everywhere: "Signed out of all devices", email_verified: "Email confirmed", registered: "Account created", backup_codes_regenerated: "Backup codes regenerated", login_google: "Signed in with Google", login_blocked_locked: "Sign-in blocked while locked" };

async function Content({ searchParams }: { searchParams: Promise<{ mfa?: string; sent?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const me = await db.user.findUniqueOrThrow({ where: { id: u.id } });
  const events = await db.auditLog.findMany({ where: { target: u.id, action: { startsWith: "auth." } }, orderBy: { at: "desc" }, take: 12 });
  const pending = !me.mfaEnabled && me.mfaSecretEnc ? decrypt(me.mfaSecretEnc) : null;
  const qr = pending ? await QRCode.toDataURL(otpauthUrl(me.email, "SarveSukhinah", pending), { margin: 1, width: 220 }) : null;
  const card = "glass-light mt-6 p-6";
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl">Account security</h1>
      {u.role === "ADMIN" && adminMfaRequired() && !me.mfaEnabled && <p role="alert" className="mt-4 rounded-lg bg-maroon/10 p-3 text-maroon"><b>Administrators must use two-factor authentication.</b> Turn it on below to continue to the admin area.</p>}
      {sp.sent && <p role="status" className="mt-4 rounded-lg bg-forest/10 p-3 text-forest">If your email isn’t confirmed yet, we’ve sent a new confirmation link.</p>}

      <section className={card} aria-labelledby="em"><h2 id="em" className="text-xl">Email</h2>
        <p className="mt-1">{me.email} — {me.emailVerified ? <span className="text-forest">confirmed</span> : <span className="text-maroon">not confirmed</span>}</p>
        {!me.emailVerified && <form action={resendVerification} className="mt-3"><button className="rounded-full border border-maroon px-5 py-2 font-semibold text-maroon">Resend confirmation email</button></form>}
        {googleEnabled() && <p className="mt-2 text-sm text-charcoal/70">You can also sign in with Google.</p>}</section>

      <section className={card} aria-labelledby="tf"><h2 id="tf" className="text-xl">Two-factor authentication</h2>
        <p className="mt-1 text-charcoal/75">Adds a 6-digit code from your phone to every sign-in, so a stolen password alone isn’t enough.</p>
        {me.mfaEnabled ? (<div className="mt-4 space-y-6"><p className="text-forest">On.</p><div><h3 className="text-lg">New backup codes</h3><Regenerate /></div><div><h3 className="text-lg">Turn off</h3><DisableMfa /></div></div>)
          : pending && qr ? <div className="mt-4"><ConfirmMfa qr={qr} secret={pending} /></div>
          : <form action={startMfa} className="mt-4"><button className="rounded-full bg-maroon px-5 py-2 font-semibold text-ivory">Set up two-factor</button></form>}</section>

      <section className={card} aria-labelledby="pw"><h2 id="pw" className="text-xl">Change password</h2><p className="mt-1 text-sm text-charcoal/70">Changing it signs you out of every device.</p><div className="mt-3">{me.passwordHash ? <ChangePassword /> : <p>Your account uses Google sign-in; there is no password to change.</p>}</div></section>

      <section className={card} aria-labelledby="so"><h2 id="so" className="text-xl">Devices</h2><p className="mt-1 text-sm text-charcoal/70">Lost a phone or used a shared computer? Sign out everywhere.</p>
        <form action={signOutEverywhere} className="mt-3"><button className="rounded-full border border-maroon px-5 py-2 font-semibold text-maroon">Sign out of all devices</button></form></section>

      <section className={card} aria-labelledby="ac"><h2 id="ac" className="text-xl">Recent security activity</h2>
        <ul className="mt-3 divide-y divide-sandstone text-sm">{events.map((e) => <li key={e.id} className="flex justify-between py-2"><span>{LABELS[e.action.replace("auth.", "")] ?? e.action}</span><span className="text-charcoal/60">{fmtDate(e.at)}</span></li>)}</ul>
        {events.length === 0 && <p className="text-charcoal/60">Nothing yet.</p>}</section>
    </div>
  );
}
export const metadata = { title: "Account security", robots: { index: false } };
export default function Page(props: PageProps<"/account/security">) { return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content searchParams={props.searchParams} /></Suspense>; }
