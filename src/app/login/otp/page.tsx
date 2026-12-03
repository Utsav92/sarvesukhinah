import { Suspense } from "react";
import { connection } from "next/server";
import OtpForm from "./form";
import { safeNext } from "@/lib/next-url";
import { pendingUser, maskEmail } from "@/lib/security/otp";
export const metadata = { title: "Enter your code" };

async function Content({ searchParams }: { searchParams: Promise<{ p?: string; next?: string }> }) {
  await connection();
  const sp = await searchParams;
  const u = await pendingUser(sp.p ?? "");
  // Never redirect from here: after a correct code this page re-renders with the used handle, and the same form instance must stay mounted to finish its own full-page load.
  return <OtpForm handle={sp.p ?? ""} next={safeNext(sp.next)} email={u ? maskEmail(u.email) : ""} expired={!u} />;
}
export default function Page(props: PageProps<"/login/otp">) {
  return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content searchParams={props.searchParams} /></Suspense>;
}
