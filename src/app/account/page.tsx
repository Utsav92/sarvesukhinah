import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";


async function Content() {
  const u = await requireRole("CUSTOMER", "PANDIT", "ADMIN", "SUPPORT");
  const notes = await db.notification.findMany({ where: { userId: u.id }, orderBy: { createdAt: "desc" }, take: 8 });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">Welcome, {u.name ?? u.email}</h1>
      {u.role === "ADMIN" && <Link className="mt-2 block underline" href="/admin">Admin dashboard</Link>}
      <p className="mt-2 text-charcoal/70">Role: {u.role.toLowerCase()}</p>
      <Link className="mt-2 block underline" href="/account/security">Account security (password, two-factor)</Link>
      <h2 className="mt-8 text-xl">Notifications</h2>
      <ul className="mt-2 space-y-2">{notes.map((n) => <li key={n.id} className="rounded-lg border border-sandstone bg-white p-3"><b>{n.title}</b><div className="text-sm">{n.body}</div></li>)}</ul>
      {notes.length === 0 && <p className="text-charcoal/70">Nothing yet.</p>}
      {u.role === "ADMIN" && <><Link className="mt-2 block underline" href="/admin/settings">Platform settings</Link><Link className="mt-2 block underline" href="/admin/festivals">Festival invitations</Link><Link className="mt-2 block underline" href="/admin/seva">Seva contributions</Link><Link className="mt-2 block underline" href="/admin/catalogue">Service catalogue</Link><Link className="mt-2 block underline" href="/admin/knowledge">Assistant knowledge base</Link><Link className="mt-2 block underline" href="/admin/images">Images</Link><Link className="mt-2 block underline" href="/admin/legal">Legal pages</Link></>}
    </div>
  );
}
export default function Page() { return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content /></Suspense>; }
