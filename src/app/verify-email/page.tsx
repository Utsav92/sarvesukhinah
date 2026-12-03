import { Suspense } from "react";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { consumeToken } from "@/lib/security/tokens";
import { securityEvent } from "@/lib/security/events";

// A GET must not consume the link (mail scanners prefetch links), so confirming is a deliberate button press.
async function confirm(fd: FormData) {
  "use server";
  const userId = await consumeToken(String(fd.get("token") ?? ""), "EMAIL_VERIFY");
  if (!userId) redirect("/verify-email?bad=1");
  await db.user.update({ where: { id: userId }, data: { emailVerified: new Date() } });
  await securityEvent("email_verified", userId);
  redirect("/login?n=verified");
}
async function Content({ searchParams }: { searchParams: Promise<{ token?: string; bad?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">Confirm your email</h1>
      {sp.bad || !sp.token ? <p role="alert" className="mt-4 rounded-lg bg-maroon/10 p-3 text-maroon">This confirmation link is invalid, already used, or has expired. Sign in and resend it from Account → Security.</p> : (
        <form action={confirm} className="mt-6"><input type="hidden" name="token" value={sp.token} /><p className="mb-4">Press the button to confirm this email address for your SarveSukhinah account.</p><button className="rounded-full bg-maroon px-6 py-3 font-semibold text-ivory">Confirm email</button></form>)}
    </div>
  );
}
export const metadata = { title: "Confirm email", robots: { index: false } };
export default function Page(props: PageProps<"/verify-email">) { return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content searchParams={props.searchParams} /></Suspense>; }
