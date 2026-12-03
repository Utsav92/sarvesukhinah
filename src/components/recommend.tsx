import Link from "next/link";
import { db } from "@/lib/db";
import { ServiceTile } from "@/components/tiles";
import { approvedImages } from "@/lib/site-images";
import { recommendFor, describeDay } from "@/lib/recommend";

/** A rail of ceremonies suggested for `day`, each with the reason it is suggested. */
export async function RecommendedRail({ day, limit = 4, showLink = true }: { day: string; limit?: number; showLink?: boolean }) {
  const { info, recs, notes } = await recommendFor(day, { limit });
  if (recs.length === 0) return null;
  const svcs = await db.service.findMany({ where: { slug: { in: recs.map((r) => r.slug) }, status: "PUBLISHED" }, include: { category: true } });
  const bySlug = new Map(svcs.map((s) => [s.slug, s]));
  const img = await approvedImages([...recs.map((r) => `service:${r.slug}`), ...svcs.map((s) => `category:${s.category.slug}`)]);
  return (
    <div>
      <p className="text-sm text-ivory/65">{describeDay(info)}{showLink && <> · <Link href="/recommendations" className="underline">see the auspicious calendar</Link></>}</p>
      {notes.map((n) => <p key={n.title} className="mt-2 rounded-lg bg-ivory/10 p-3 text-sm text-ivory/80"><b>{n.title}.</b> {n.detail}</p>)}
      <ul className="grid-dim mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {recs.map((r) => { const s = bySlug.get(r.slug); if (!s) return null; return (
          <li key={r.slug} className="flex flex-col">
            <ServiceTile s={s} imgId={img.get(`service:${s.slug}`) ?? img.get(`category:${s.category.slug}`)} className="flex-1" />
            <ul className="mt-2 space-y-1 px-1 text-xs text-ivory/70">{r.reasons.slice(0, 2).map((x) => <li key={x.title}><b className="text-[#f3c77a]">{x.title}:</b> {x.detail}</li>)}</ul>
          </li>); })}
      </ul>
    </div>
  );
}
