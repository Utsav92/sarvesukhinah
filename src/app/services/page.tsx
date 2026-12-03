import Form from "next/form";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { approvedImages } from "@/lib/site-images";
import { ServiceTile } from "@/components/tiles";
import { Reveal } from "@/components/fx";
import { isConsultation } from "@/lib/consultations";
import { Billboard } from "@/components/billboard";
import { Kinetic } from "@/components/kinetic";

export const metadata = { title: "Puja & ceremony catalogue" };

async function ServicesContent({ searchParams }: PageProps<"/services">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const category = typeof sp.category === "string" ? sp.category : undefined;
  // A ceremony is listed if it is published, OR it carries an indicative price from the catalogue
  // (unpublished ones show as cards only; their detail page stays closed until real copy is approved).
  const listed = { status: { not: "ARCHIVED" as const }, OR: [{ status: "PUBLISHED" as const }, { indicative: { some: { minPaise: { not: null } } } }] }; // ARCHIVED = withdrawn
  const [services, cats] = await Promise.all([
    db.service.findMany({
      where: {
        AND: [listed],
        ...(category && { category: { slug: category } }),
        ...(q && { OR: [{ title: { contains: q, mode: "insensitive" } }, { aliases: { has: q } }, { summary: { contains: q, mode: "insensitive" } }] }),
      },
      include: { category: true, indicative: true },
      orderBy: [{ category: { sort: "asc" } }, { title: "asc" }],
    }),
    db.category.findMany({ where: { services: { some: { status: { not: "ARCHIVED" } } } }, orderBy: { sort: "asc" } }),
  ]);
  const img = await approvedImages([...services.map((s) => `service:${s.slug}`), ...Array.from(new Set(services.map((s) => `category:${s.category.slug}`)))]);
  const active = cats.find((c) => c.slug === category);
  const imageOf = (s: (typeof services)[number]) => img.get(`service:${s.slug}`) ?? img.get(`category:${s.category.slug}`);
  const first = services.find(imageOf);
  const featured = first ? { image: imageOf(first)!, title: first.title, category: first.category.title, summary: first.status === "PUBLISHED" ? first.summary : "" } : null;

  return (
    <div className="cinema min-h-screen">
      <Billboard key={`${category ?? "all"}:${q}`} initial={featured}>
        <p className="eyebrow">Catalogue</p>
        <h1 className="display mt-3 !text-[clamp(2.2rem,5vw,4.2rem)]"><Kinetic key={category ?? "all"} text={active ? active.title : "Pujas & ceremonies"} /></h1>
        <p className="lead mt-4 max-w-2xl">{active?.slug === "muhurat" ? "Call Shri Janak Pandya for free consultation." : active && isConsultation(active.slug) ? "Call Shri Janak Pandya to book a consultation." : "Choose a ceremony, then call Shri Janak Pandya to arrange it."}</p>
        <Form action="/services" className="glass mt-8 flex max-w-xl items-center gap-2 !rounded-full p-2 pl-6">
          {category && <input type="hidden" name="category" value={category} />}
          <label className="sr-only" htmlFor="q">Search</label>
          <input id="q" name="q" defaultValue={q} placeholder="Search ceremonies" className="min-w-0 flex-1 bg-transparent py-2 text-ivory placeholder:text-ivory/55 focus:outline-none" />
          <button className="btn btn-saffron !py-2.5">Search</button>
        </Form>
      </Billboard>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <p className="mb-6 text-sm text-ivory/55">{services.length} {active && isConsultation(active.slug) ? `consultation${services.length === 1 ? "" : "s"}` : `ceremon${services.length === 1 ? "y" : "ies"}`}</p>
        {services.length === 0 ? (
          <p className="py-16 text-center text-ivory/70">No ceremonies match your search.</p>
        ) : (
          <ul className="grid-dim grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <li key={s.id}><Reveal delay={(i % 3) * 90}><ServiceTile s={s} imgId={imageOf(s)} /></Reveal></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function Services(props: PageProps<"/services">) {
  return (
    <Suspense fallback={<div className="cinema min-h-[70vh] px-4 py-24 text-center text-ivory/70" role="status">Loading…</div>}>
      <ServicesContent {...props} />
    </Suspense>
  );
}
