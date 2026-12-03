"use client";
import { useActionState } from "react";
import { resetPassword, type ResetState } from "./actions";

export default function ResetForm({ token }: { token: string }) {
  const [s, action, pending] = useActionState<ResetState, FormData>(resetPassword, {});
  const f = "mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-2";
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">Choose a new password</h1>
      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="token" value={token} />
        {s.error && <p role="alert" className="rounded-lg bg-maroon/10 p-3 text-maroon">{s.error}</p>}
        {s.problems && <ul role="alert" className="list-disc rounded-lg bg-maroon/10 p-3 pl-7 text-maroon">{s.problems.map((p) => <li key={p}>{p}</li>)}</ul>}
        <div><label htmlFor="password" className="font-medium">New password</label><input id="password" name="password" type="password" autoComplete="new-password" required className={f} /><p className="text-sm text-charcoal/70">At least 10 characters. We reject common and breached passwords.</p></div>
        <div><label htmlFor="confirm" className="font-medium">Confirm new password</label><input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={f} /></div>
        <button disabled={pending} className="w-full rounded-full bg-maroon px-5 py-3 font-semibold text-ivory disabled:opacity-60">{pending ? "Saving…" : "Change password"}</button>
      </form>
    </div>
  );
}
