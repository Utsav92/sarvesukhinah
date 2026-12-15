import Link from "next/link";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { ServiceTile } from "@/components/tiles";
import { approvedImages } from "@/lib/site-images";
import { recommendFor, describeDay } from "@/lib/recommend";
import { discover, becauseYouViewed, SEEN_COOKIE, type Pick } from "@/lib/discover";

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

/** Netflix-style rows under the calendar's picks: "More for you today", and what is near the visitor's recent views. */
export async function MoreForYou({ day }: { day: string }) {
  const seen = ((await cookies()).get(SEEN_COOKIE)?.value ?? "").split(".").filter(Boolean).slice(0, 8);
  const [{ recs, notes }, svcs] = await Promise.all([recommendFor(day, { limit: 4 }), db.service.findMany({ where: { status: "PUBLISHED" }, include: { category: true } })]);
  const items = svcs.map((s) => ({ slug: s.slug, title: s.title, category: s.category.slug, categoryTitle: s.category.title }));
  const shown = recs.map((r) => r.slug);
  const today = discover(day, items, shown, { avoidBeginnings: notes.length > 0 });
  const viewed = becauseYouViewed(day, items, seen, [...shown, ...today.map((p) => p.slug)]);
  const bySlug = new Map(svcs.map((s) => [s.slug, s]));
  const img = await approvedImages([...today, ...viewed].flatMap((p) => [`service:${p.slug}`, `category:${bySlug.get(p.slug)!.category.slug}`]));
  const row = (title: string, picks: Pick[]) => picks.length > 0 && (
    <div className="mt-12">
      <h3 className="font-serif text-2xl text-ivory">{title}</h3>
      <ul className="grid-dim mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {picks.map((p) => { const s = bySlug.get(p.slug)!; return (
          <li key={p.slug} className="flex flex-col">
            <ServiceTile s={s} imgId={img.get(`service:${s.slug}`) ?? img.get(`category:${s.category.slug}`)} className="flex-1" />
            <p className="mt-2 px-1 text-xs text-ivory/70">{p.why}</p>
          </li>); })}
      </ul>
    </div>);
  return <>{row("More for you today", today)}{row("Based on what you looked at", viewed)}</>;
}
