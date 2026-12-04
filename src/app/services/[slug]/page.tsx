import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { approvedImages } from "@/lib/site-images";
import { Backdrop } from "@/components/billboard";
import { siteUrl, jsonLd } from "@/lib/site";
import { CallButtons } from "@/components/phones";
import { nextFavourableDays } from "@/lib/recommend";
import { istDay } from "@/lib/panchang";
import { Reveal } from "@/components/fx";
import { isConsultation } from "@/lib/consultations";
import { Kinetic } from "@/components/kinetic";
import { RememberView } from "@/components/remember-view";
import { SEEN_COOKIE } from "@/lib/discover";

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = await db.service.findFirst({ where: { slug, status: "PUBLISHED" } });
  return s ? { title: s.seoTitle ?? s.title, description: (s.seoDescription ?? s.summary).slice(0, 160), alternates: { canonical: `/services/${s.slug}` }, openGraph: { title: s.seoTitle ?? s.title, description: (s.seoDescription ?? s.summary).slice(0, 160), url: `/services/${s.slug}` } } : {};
}

async function ServicePageContent({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = await db.service.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { category: true },
  });
  if (!s) notFound();
  const consult = isConsultation(s.category.slug);
  const free = s.category.slug === "muhurat";
  const favourable = nextFavourableDays(s.slug, istDay(new Date()));
  const imgMap = await approvedImages([`service:${s.slug}`, `category:${s.category.slug}`]);
  const imgId = imgMap.get(`service:${s.slug}`) ?? imgMap.get(`category:${s.category.slug}`);
  const related = await db.service.findMany({ where: { status: "PUBLISHED", categoryId: s.categoryId, id: { not: s.id } }, select: { slug: true, title: true }, orderBy: { title: "asc" }, take: 6 });

  return (
    <article className="cinema">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@graph": [
        { "@type": "Service", name: s.title, description: s.summary, serviceType: s.category.title, url: `${siteUrl()}/services/${s.slug}`, areaServed: { "@type": "Country", name: "India" } },
        { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: siteUrl() }, { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl()}/services` }, { "@type": "ListItem", position: 3, name: s.title }] },
      ] }) }} />

      {/* the picture of this ceremony fills the screen behind the whole page */}
      <Backdrop image={imgId} />
      <RememberView slug={s.slug} name={SEEN_COOKIE} />
      <header className="billboard-head detail-head mx-auto max-w-7xl px-4 pb-14 pt-8 sm:px-6">
          <div className="max-w-2xl">
            <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ivory/65"><Link href="/" className="link-u">Home</Link> › <Link href="/services" className="link-u">Services</Link> › <span className="text-ivory/90">{s.title}</span></nav>
            <p className="eyebrow">{s.category.title}</p>
            <h1 className="display mt-3 !text-[clamp(2.2rem,5.2vw,4.4rem)]"><Kinetic key={s.slug} text={s.title} /></h1>
            {s.aliases.length > 0 && <p className="mt-3 text-ivory/65">Also known as {s.aliases.join(", ")}</p>}
            <p className="lead mt-6 max-w-xl">{s.summary}</p>
            <p className="mt-3 max-w-xl text-xs text-ivory/55">{consult ? "Consultations are with Shri Janak Pandya; call to agree a time." : "Customs vary by region and family tradition; Shri Janak Pandya confirms the exact rituals."}</p>
            <a href="#arrange" className="btn btn-glass mt-8">{consult ? "Book a consultation" : "Arrange this ceremony"} ↓</a>
          </div>
      </header>

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-14">
        {s.significance && <Reveal><section className="detail-card p-7"><h2 className="text-2xl">Good to know</h2><p className="mt-2 text-ivory/85">{s.significance}</p></section></Reveal>}
        {s.samagri.length > 0 && (
          <Reveal><section className="detail-card p-7">
            <h2 className="text-2xl">Typical samagri</h2>
            <ul className="mt-3 grid list-disc gap-1 pl-5 sm:grid-cols-2">{s.samagri.map((x) => <li key={x}>{x}</li>)}</ul>
            <p className="mt-3 text-sm text-ivory/70">Shri Janak Pandya will confirm the exact list.</p>
          </section></Reveal>
        )}
        <Reveal><section id="arrange" className="detail-card scroll-mt-24 p-7">
          <h2 className="text-2xl">{consult ? "Book a consultation" : "Arrange this ceremony"}</h2>
          {free && <p className="mt-3 text-ivory/80"><b className="text-[#f3c77a]">Free consultation.</b></p>}
          <p className="mt-4 text-sm text-ivory/70">
            <span className="mb-3 flex flex-wrap gap-3"><CallButtons className="btn btn-saffron" /></span>
            {free ? "Call Shri Janak Pandya for free consultation." : `${consult ? "To book this consultation" : "To arrange this ceremony"}, call Shri Janak Pandya.`}
          </p>
        </section></Reveal>
        {favourable.length > 0 && (
          <Reveal><section className="detail-card p-7" aria-labelledby="fav">
            <h2 id="fav" className="text-2xl">Traditionally favourable days</h2>
            <p className="mt-1 text-sm text-ivory/70">From the moon’s phase. Customs vary, so confirm with Shri Janak Pandya; no day guarantees any result.</p>
            <ul className="mt-4 space-y-2">{favourable.map((f) => <li key={f.day} className="flex flex-wrap items-center justify-between gap-2"><span><b>{new Date(`${f.day}T12:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })}</b> · {f.title}</span></li>)}</ul>
          </section></Reveal>)}
        {related.length > 0 && (
          <Reveal><section aria-labelledby="rel"><h2 id="rel" className="text-2xl">More in {s.category.title}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">{related.map((r) => <li key={r.slug}><Link className="detail-card inline-block !rounded-full px-4 py-1.5" href={`/services/${r.slug}`}>{r.title}</Link></li>)}</ul></section></Reveal>)}
      </div>
    </article>
  );
}

export default function ServicePage(props: PageProps<"/services/[slug]">) {
  return (
    <Suspense fallback={<div className="cinema min-h-[60vh] px-4 py-24 text-center text-ivory/70" role="status">Loading…</div>}>
      <ServicePageContent {...props} />
    </Suspense>
  );
}
