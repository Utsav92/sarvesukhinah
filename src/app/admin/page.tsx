import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { Page } from "@/lib/ui";

async function Content() {
  await requireRole("ADMIN");
  const links: [string, string][] = [["/admin/seva", "Charity & Seva"], ["/admin/festivals", "Festival invitations"], ["/admin/catalogue", "Ceremonies & prices"], ["/admin/images", "Images"], ["/admin/legal", "Legal pages"], ["/admin/settings", "Company details"], ["/account/security", "My security (password, two-factor)"]];
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl">Admin</h1>
      <p className="mt-1 text-charcoal/70">Customers arrange pujas and consultations by phone, so there are no online bookings to manage.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">{links.map(([h, t]) => <li key={h}><Link className="underline" href={h as never}>{t}</Link></li>)}</ul>
    </div>
  );
}
export default function P() { return <Page><Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content /></Suspense></Page>; }
