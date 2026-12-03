"use client";
import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { login, loginWithGoogle, type LoginState } from "./actions";

export default function LoginForm({ next, google, notice }: { next: string; google: boolean; notice?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [code, setCode] = useState("");
  useEffect(() => { if (state.redirectTo) window.location.assign(state.redirectTo); }, [state.redirectTo]);
  const field = "mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-2";
  const busy = pending || !!state.redirectTo;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">Sign in</h1>
      {notice && <p role="status" className="mt-4 rounded-lg bg-forest/10 p-3 text-forest">{notice}</p>}
      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={next} />
        {state.error && <p role="alert" className="rounded-lg bg-maroon/10 p-3 text-maroon">{state.error}</p>}
        <div><label htmlFor="email" className="font-medium">Email</label><input id="email" name="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></div>
        <div><label htmlFor="password" className="font-medium">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} /></div>
        {state.mfaRequired && (
          <div><label htmlFor="code" className="font-medium">Authentication code</label>
            <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus required value={code} onChange={(e) => setCode(e.target.value)} className={field} />
            <p className="text-sm text-charcoal/70">From your authenticator app, or one of your backup codes.</p></div>)}
        <button disabled={busy} className="w-full rounded-full bg-maroon px-5 py-3 font-semibold text-ivory disabled:opacity-60">{busy ? "Signing in…" : state.mfaRequired ? "Verify and sign in" : "Sign in"}</button>
      </form>
      <p className="mt-3 text-sm"><Link href="/forgot-password" className="underline">Forgot your password?</Link></p>
      {google && (<>
        <div className="my-5 flex items-center gap-3 text-sm text-charcoal/60"><span className="h-px flex-1 bg-sandstone" />or<span className="h-px flex-1 bg-sandstone" /></div>
        <form action={loginWithGoogle}><input type="hidden" name="next" value={next} /><button className="w-full rounded-full border border-maroon px-5 py-3 font-semibold text-maroon">Continue with Google</button></form>
      </>)}
    </div>
  );
}
