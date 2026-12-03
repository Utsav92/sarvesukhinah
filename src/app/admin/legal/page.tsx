import Link from "next/link";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { publishBlockers } from "@/lib/legal";
import { Page } from "@/lib/ui";

async function Content() {
  await requireRole("ADMIN");
  const [pages, s] = await Promise.all([db.legalPage.findMany({ orderBy: { title: "asc" } }), db.companySettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } })]);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">Legal pages</h1>
      <p className="mt-2 rounded-lg bg-sandstone/60 p-3 text-sm">These are <b>templates for a qualified lawyer to review</b>. They are not legal advice, and publishing one does not make the business compliant. A page can’t be published while it has unfilled [[placeholders]], unconfirmed company details, or no recorded reviewer.</p>
      <ul className="mt-6 divide-y divide-sandstone">{pages.map((p) => {
        const b = publishBlockers(p.body, s, p.reviewedBy);
        return <li key={p.id} className="flex items-center justify-between py-3"><Link className="underline" href={`/admin/legal/${p.slug}`}>{p.title}</Link>
          <span className="text-sm text-charcoal/70">{p.status === "PUBLISHED" ? "published" : b.length ? `draft · ${b.length} blocker${b.length > 1 ? "s" : ""}` : "draft · ready to publish"}</span></li>; })}</ul>
    </div>
  );
}
export default function P() { return <Page><Content /></Page>; }
