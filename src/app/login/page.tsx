import { Suspense } from "react";
import LoginForm from "./form";
import { safeNext } from "@/lib/next-url";
import { googleEnabled } from "@/lib/security/policy";

const NOTICES: Record<string, string> = {
  registered: "Account created. Check your email to confirm your address, then sign in.",
  reset: "Your password was changed. Sign in with the new one.",
  changed: "Your password was changed and every other device was signed out. Sign in again.",
  out: "You’ve been signed out of every device.",
  verified: "Email confirmed. You can sign in.",
};
async function Content({ searchParams }: { searchParams: Promise<{ next?: string; n?: string }> }) {
  const sp = await searchParams;
  return <LoginForm next={safeNext(sp.next)} google={googleEnabled()} notice={sp.n ? NOTICES[sp.n] : undefined} />;
}
export default function Login(props: PageProps<"/login">) {
  return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content searchParams={props.searchParams} /></Suspense>;
}
