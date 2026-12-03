"use client";
import { useActionState, useEffect } from "react";
import Link from "next/link";
import { register, type FormState } from "./actions";
import { loginWithGoogle } from "@/app/login/actions";

export default function RegisterForm({ next, google }: { next: string; google: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(register, {});
  const fe = state.fieldErrors ?? {};
  useEffect(() => { if (state.redirectTo) window.location.assign(state.redirectTo); }, [state.redirectTo]);
  const field = "mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-2";
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">Create your account</h1>
      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label htmlFor="website">Website</label><input id="website" name="website" tabIndex={-1} autoComplete="off" /></div>
        {state.error && <p role="alert" className="rounded-lg bg-maroon/10 p-3 text-maroon">{state.error}</p>}
        <div><label htmlFor="name" className="font-medium">Full name</label><input id="name" name="name" autoComplete="name" className={field} aria-describedby="name-e" /><p id="name-e" className="text-sm text-maroon">{fe.name?.[0]}</p></div>
        <div><label htmlFor="email" className="font-medium">Email</label><input id="email" name="email" type="email" autoComplete="email" className={field} /><p className="text-sm text-maroon">{fe.email?.[0]}</p></div>
        <div><label htmlFor="phone" className="font-medium">Mobile number <span className="font-normal text-charcoal/60">(optional)</span></label><input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" className={field} /><p className="text-sm text-maroon">{fe.phone?.[0]}</p></div>
        <div><label htmlFor="password" className="font-medium">Password</label><input id="password" name="password" type="password" autoComplete="new-password" className={field} /><p className="text-sm text-charcoal/70">At least 10 characters. A passphrase works well. We reject common and breached passwords.</p><p className="text-sm text-maroon">{fe.password?.map((m) => <span key={m} className="block">{m}</span>)}</p></div>
        <button disabled={pending} className="w-full rounded-full bg-maroon px-5 py-3 font-semibold text-ivory disabled:opacity-60">{pending ? "Creating…" : "Create account"}</button>
      </form>
      {google && (<>
        <div className="my-5 flex items-center gap-3 text-sm text-charcoal/60"><span className="h-px flex-1 bg-sandstone" />or sign up with Google<span className="h-px flex-1 bg-sandstone" /></div>
        <form action={loginWithGoogle}><input type="hidden" name="next" value={next} /><button className="w-full rounded-full border border-maroon px-4 py-3 font-semibold text-maroon">Continue with Google</button></form>
        <p className="mt-2 text-xs text-charcoal/60">We’ll email a one-time code to your Google address the first time you sign in.</p>
      </>)}
      <p className="mt-4 text-sm">Already registered? <Link href={next !== "/account" ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="underline">Sign in</Link></p>
    </div>
  );
}
