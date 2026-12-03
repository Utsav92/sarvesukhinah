"use client";
import { useActionState } from "react";
import { requestReset, type ForgotState } from "./actions";

export default function ForgotForm() {
  const [s, action, pending] = useActionState<ForgotState, FormData>(requestReset, {});
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">Reset your password</h1>
      {s.done ? (
        <p role="status" className="mt-6 rounded-lg bg-forest/10 p-4 text-forest">If an account exists for that email, we’ve sent a link to reset the password. It works once and expires in 1 hour.</p>
      ) : (
        <form action={action} className="mt-6 space-y-4">
          {s.error && <p role="alert" className="rounded-lg bg-maroon/10 p-3 text-maroon">{s.error}</p>}
          <div><label htmlFor="email" className="font-medium">Email</label><input id="email" name="email" type="email" autoComplete="email" required className="mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-2" /></div>
          <button disabled={pending} className="w-full rounded-full bg-maroon px-5 py-3 font-semibold text-ivory disabled:opacity-60">{pending ? "Sending…" : "Send reset link"}</button>
        </form>)}
    </div>
  );
}
