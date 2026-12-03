"use client";
import { useActionState, useEffect } from "react";
import Link from "next/link";
import { submitOtp, resendOtp, type OtpState } from "./actions";

export default function OtpForm({ handle, next, email, expired }: { handle: string; next: string; email: string; expired: boolean }) {
  const [s, verify, pending] = useActionState<OtpState, FormData>(submitOtp, {});
  const [r, resend, resending] = useActionState<OtpState, FormData>(resendOtp, {});
  useEffect(() => { if (s.redirectTo) window.location.assign(s.redirectTo); }, [s.redirectTo]);
  if (s.redirectTo) return <div className="mx-auto max-w-md px-4 py-12"><h1 className="text-3xl">Signed in</h1><p className="mt-3 text-charcoal/80" role="status">Taking you to your account…</p></div>;
  if (expired) return <div className="mx-auto max-w-md px-4 py-12"><h1 className="text-3xl">Code page expired</h1><p className="mt-3 text-charcoal/80">This sign-in step has ended. Please sign in again to get a new code.</p><p className="mt-4"><Link href="/login" className="underline">Back to sign in</Link></p></div>;
  const field = "mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-3 text-center text-2xl tracking-[0.5em]";
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">Enter your code</h1>
      <p className="mt-3 text-charcoal/80">This is your first sign-in, so we emailed a 6-digit code to <b>{email}</b>. Open your inbox (check spam too) and enter it below. It expires in 10 minutes.</p>
      <form action={verify} className="mt-6 space-y-4">
        <input type="hidden" name="p" value={handle} /><input type="hidden" name="next" value={next} />
        {s.error && <p role="alert" className="rounded-lg bg-maroon/10 p-3 text-maroon">{s.error}</p>}
        <div><label htmlFor="code" className="font-medium">6-digit code</label>
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={7} autoFocus required className={field} /></div>
        <button disabled={pending || !!s.redirectTo} className="w-full rounded-full bg-maroon px-5 py-3 font-semibold text-ivory disabled:opacity-60">{pending || s.redirectTo ? "Verifying…" : "Verify and sign in"}</button>
      </form>
      <form action={resend} className="mt-4">
        <input type="hidden" name="p" value={handle} />
        {r.info && <p role="status" className="mb-2 rounded-lg bg-forest/10 p-3 text-forest">{r.info}</p>}
        {r.error && <p role="alert" className="mb-2 rounded-lg bg-maroon/10 p-3 text-maroon">{r.error}</p>}
        <button disabled={resending} className="text-sm underline">Didn’t get it? Send a new code</button>
      </form>
      <p className="mt-6 text-sm"><Link href="/login" className="underline">Back to sign in</Link></p>
    </div>
  );
}
