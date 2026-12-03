import Link from "next/link";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { Page } from "@/lib/ui";

async function Content({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireRole("ADMIN");
  const sp = await searchParams;
  const [list, counts] = await Promise.all([
    db.service.findMany({ where: { ...(sp.status && { status: sp.status as never }), ...(sp.q && { title: { contains: sp.q, mode: "insensitive" } }) }, include: { category: true }, orderBy: [{ category: { sort: "asc" } }, { title: "asc" }], take: 300 }),
    db.service.groupBy({ by: ["status"], _count: true }),
  ]);
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl">Service catalogue</h1>
      <p className="mt-1 text-charcoal/70">{counts.map((c) => `${c._count} ${c.status.toLowerCase()}`).join(" · ")}. Only published services with real descriptions are visible to customers and to the assistant.</p>
      <form className="mt-4 flex flex-wrap gap-2">
        <label className="sr-only" htmlFor="q">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="Search title" className="rounded-lg border border-sandstone bg-white px-3 py-2" />
        <label className="sr-only" htmlFor="st">Status</label><select id="st" name="status" defaultValue={sp.status ?? ""} className="rounded-lg border border-sandstone bg-white px-3 py-2"><option value="">All</option>{["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"].map((s) => <option key={s}>{s}</option>)}</select>
        <button className="rounded-full bg-maroon px-4 py-2 text-ivory">Filter</button>
      </form>
      <ul className="mt-6 divide-y divide-sandstone">{list.map((s) => <li key={s.id} className="flex justify-between py-2"><Link className="underline" href={`/admin/catalogue/${s.id}`}>{s.title}</Link><span className="text-sm text-charcoal/70">{s.category.title} · {s.status.toLowerCase()}</span></li>)}</ul>
    </div>
  );
}
export default function P(props: PageProps<"/admin/catalogue">) { return <Page><Content searchParams={props.searchParams} /></Page>; }
