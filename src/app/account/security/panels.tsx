"use client";
import { useActionState } from "react";
import { confirmMfa, disableMfa, regenerateCodes, changePassword, type SecState } from "./actions";

const f = "mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-2";
const btn = "rounded-full bg-maroon px-5 py-2 font-semibold text-ivory disabled:opacity-60";
const Msg = ({ s }: { s: SecState }) => (<>
  {s.error && <p role="alert" className="rounded-lg bg-maroon/10 p-3 text-maroon">{s.error}</p>}
  {s.problems && <ul role="alert" className="list-disc rounded-lg bg-maroon/10 p-3 pl-7 text-maroon">{s.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
  {s.ok && <p role="status" className="rounded-lg bg-forest/10 p-3 text-forest">{s.ok}</p>}
</>);
function Codes({ codes }: { codes: string[] }) {
  return (<div className="rounded-xl border border-gold bg-ivory p-4"><p className="font-medium">Save these backup codes now. Each works once, and they won’t be shown again.</p>
    <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-sm" aria-label="Backup codes">{codes.map((c) => <li key={c}>{c}</li>)}</ul></div>);
}

export function ConfirmMfa({ qr, secret }: { qr: string; secret: string }) {
  const [s, action, pending] = useActionState<SecState, FormData>(confirmMfa, {});
  return (<div className="space-y-3">
    {!s.codes && (<>
      <p>1. Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password…). </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt="QR code to add SarveSukhinah to your authenticator app" width={200} height={200} className="rounded-lg border border-sandstone bg-white p-2" />
      <p className="text-sm text-charcoal/70">Can’t scan? Enter this key manually: <code className="select-all font-mono">{secret}</code></p>
      <form action={action} className="space-y-3"><p>2. Enter the 6-digit code it shows.</p>
        <div><label htmlFor="code" className="font-medium">Code</label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className={f} /></div>
        <button disabled={pending} className={btn}>Turn on two-factor</button></form></>)}
    <Msg s={s} />{s.codes && (<><Codes codes={s.codes} /><button type="button" onClick={() => window.location.reload()} className={btn}>I’ve saved my backup codes</button></>)}
  </div>);
}
export function Regenerate() {
  const [s, action, pending] = useActionState<SecState, FormData>(regenerateCodes, {});
  return (<form action={action} className="space-y-3"><div><label htmlFor="rp" className="font-medium">Password</label><input id="rp" name="password" type="password" autoComplete="current-password" required className={f} /></div>
    <button disabled={pending} className="rounded-full border border-maroon px-5 py-2 font-semibold text-maroon disabled:opacity-60">Make new backup codes</button><Msg s={s} />{s.codes && <Codes codes={s.codes} />}</form>);
}
export function DisableMfa() {
  const [s, action, pending] = useActionState<SecState, FormData>(disableMfa, {});
  return (<form action={action} className="space-y-3"><div><label htmlFor="dp" className="font-medium">Password</label><input id="dp" name="password" type="password" autoComplete="current-password" required className={f} /></div>
    <div><label htmlFor="dc" className="font-medium">Current authenticator code</label><input id="dc" name="code" inputMode="numeric" autoComplete="one-time-code" required className={f} /></div>
    <button disabled={pending} className="rounded-full border border-maroon px-5 py-2 font-semibold text-maroon disabled:opacity-60">Turn off two-factor</button><Msg s={s} /></form>);
}
export function ChangePassword() {
  const [s, action, pending] = useActionState<SecState, FormData>(changePassword, {});
  return (<form action={action} className="space-y-3">
    <div><label htmlFor="cp" className="font-medium">Current password</label><input id="cp" name="current" type="password" autoComplete="current-password" required className={f} /></div>
    <div><label htmlFor="np" className="font-medium">New password</label><input id="np" name="password" type="password" autoComplete="new-password" required className={f} /></div>
    <div><label htmlFor="nc" className="font-medium">Confirm new password</label><input id="nc" name="confirm" type="password" autoComplete="new-password" required className={f} /></div>
    <button disabled={pending} className={btn}>Change password</button><Msg s={s} /></form>);
}
