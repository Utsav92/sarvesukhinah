import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { fmtDate } from "@/lib/ui";

// LOCAL/STAGING INBOX for emails when no mail provider is configured. Never expose publicly: the messages contain
// working verification and reset links. Open in development; in production it needs DEV_OUTBOX_PUBLIC=true (local only)
// or ALLOW_DEV_OUTBOX=true plus an admin session.
async function Content() {
  await connection();
  const dev = process.env.NODE_ENV !== "production" || process.env.DEV_OUTBOX_PUBLIC === "true";
  if (!dev) {
    if (process.env.ALLOW_DEV_OUTBOX !== "true") notFound();
    const s = await auth(); if (s?.user?.role !== "ADMIN") notFound();
  }
  const msgs = await db.emailMessage.findMany({ where: { provider: "dev-outbox" }, orderBy: { createdAt: "desc" }, take: 25 });
  const linkify = (t: string) => t.split(/(https?:\/\/\S+)/g).map((p, i) => /^https?:\/\//.test(p) ? <a key={i} href={p.replace(/^https?:\/\/[^/]+/, "")} className="break-all underline">{p}</a> : p);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">Dev inbox</h1>
      <p className="mt-2 rounded-lg bg-sandstone/60 p-3 text-sm">No email provider is configured, so messages land here instead of being sent. Add <code>RESEND_API_KEY</code> to send real email.</p>
      <ul className="mt-6 space-y-4">{msgs.map((m) => <li key={m.id} className="glass-light p-4"><p className="text-sm text-charcoal/60">{fmtDate(m.createdAt)} · to {m.to}</p><p className="font-medium">{m.subject}</p><p className="mt-2 whitespace-pre-line text-sm">{linkify(m.body)}</p></li>)}</ul>
      {msgs.length === 0 && <p className="mt-6 text-charcoal/60">No messages yet.</p>}
    </div>
  );
}
export const metadata = { title: "Dev inbox", robots: { index: false } };
export default function Page() { return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content /></Suspense>; }
