import Link from "next/link";
import Form from "next/form";
import Image from "next/image";
import { Suspense } from "react";
import { db } from "@/lib/db";
import { approvedImages } from "@/lib/site-images";
import { SiteImage } from "@/components/site-image";
import { siteUrl, jsonLd } from "@/lib/site";
import { CallButtons } from "@/components/phones";
import { Rail, Reveal } from "@/components/fx";
import { ServiceTile, CityTile } from "@/components/tiles";
import { getMoney } from "@/lib/region";
import { RecommendedRail, MoreForYou } from "@/components/recommend";
import { istDay } from "@/lib/panchang";
import { Kinetic } from "@/components/kinetic";
import { FlipSteps } from "@/components/flip-steps";
import { HomeBillboard } from "@/components/billboard";

const listed = { status: { not: "ARCHIVED" as const }, OR: [{ status: "PUBLISHED" as const }, { indicative: { some: { minPaise: { not: null } } } }] }; // ARCHIVED = withdrawn

async function HomeContent() {
  const money = await getMoney();
  const [cats, cities, approvedSvc] = await Promise.all([
    db.category.findMany({ where: { services: { some: { status: { not: "ARCHIVED" } } } }, orderBy: { sort: "asc" }, include: { _count: { select: { services: { where: listed } } } } }),
    db.city.findMany({ where: { active: true, listed: true, country: money.region }, orderBy: { name: "asc" } }),
    db.mediaAsset.findMany({ where: { approval: "APPROVED", purpose: { startsWith: "service:" } }, select: { purpose: true } }),
  ]);
  const withImg = approvedSvc.map((a) => a.purpose!.slice(8));
  const popular = await db.service.findMany({ where: { AND: [listed, { slug: { in: withImg } }] }, include: { category: true, indicative: true }, orderBy: { title: "asc" } });
  // published first, then one-per-category round robin for variety
  const byCat = new Map<string, typeof popular>();
  for (const s of popular.sort((a, b) => Number(b.status === "PUBLISHED") - Number(a.status === "PUBLISHED"))) byCat.set(s.category.slug, [...(byCat.get(s.category.slug) ?? []), s]);
  const picks: typeof popular = [];
  for (let i = 0; picks.length < 14 && i < 4; i++) for (const list of byCat.values()) if (list[i] && picks.length < 14) picks.push(list[i]);
  const marquee = (await db.service.findMany({ where: listed, select: { title: true }, orderBy: { title: "asc" }, take: 28 })).map((s) => s.title);
  const img = await approvedImages(["hero", ...cities.map((c) => `city:${c.slug}`)]);
  const totalCeremonies = cats.reduce((n, c) => n + c._count.services, 0);
  const svcImg = (slug: string) => `service:${slug}`;
  const svcImgs = await approvedImages(picks.map((p) => svcImg(p.slug)));

  const stat = (k: string, v: string) => (
    <div className="flip-in glass px-5 py-3 text-center sm:text-left"><p className="font-serif text-3xl text-ivory">{k}</p><p className="text-xs uppercase tracking-[0.16em] text-ivory/65">{v}</p></div>);

  return (
    <div className="cinema">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({ "@context": "https://schema.org", "@type": "Organization", name: "SarveSukhinah", legalName: "Sarve Sukhinah BeHappy Private Limited", url: siteUrl() }) }} />

      <HomeBillboard slides={picks.map((s) => svcImgs.get(svcImg(s.slug))).filter((id): id is string => !!id).slice(0, 8)} />

      {/* Opening section */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-24">
        <div>
          <p className="eyebrow">Traditional rituals · Shri Janak Pandya</p>
          <h1 className="display mt-5"><Kinetic text="Arrange your puja with Shri Janak Pandya, with" />{" "}<Kinetic text="clarity" from={9} wordClass="gradient-text" />{" "}<Kinetic text="at every step." from={10} /></h1>
          <p className="lead mt-6 max-w-xl">Explore ceremonies, understand what each involves, and call to arrange it with Shri Janak Pandya.</p>
          <Form action="/services" className="glass mt-9 flex max-w-xl items-center gap-2 !rounded-full p-2 pl-6">
            <label className="sr-only" htmlFor="q">Search ceremonies</label>
            <input id="q" name="q" placeholder="Try “Griha Pravesh”" className="min-w-0 flex-1 bg-transparent py-2 text-ivory placeholder:text-ivory/55 focus:outline-none" />
            <button className="btn btn-saffron !py-2.5">Search</button>
          </Form>
          <div className={`mt-8 grid max-w-md gap-3 ${cities.length ? "grid-cols-2" : "grid-cols-1 sm:max-w-[14rem]"}`}>
            {stat(String(totalCeremonies), "Ceremonies")}
            {cities.length > 0 && stat(String(cities.length), "Cities")}
          </div>
        </div>
        {img.get("hero") && (
          <div className="relative">
            <div className="absolute -inset-6 -z-0 rounded-[2.5rem] bg-[radial-gradient(closest-side,rgba(233,154,36,0.35),transparent)] blur-2xl glow-dot" aria-hidden="true" />
            <div className="glass relative overflow-hidden !rounded-[2rem] p-2.5">
              <div className="mask-in overflow-hidden rounded-[1.5rem]"><SiteImage id={img.get("hero")!} sizes="(min-width: 1024px) 600px, 100vw" priority className="ken-burns" /></div>
            </div>
            <div className="glass glass-dark float absolute -left-3 bottom-8 hidden max-w-[13rem] !rounded-2xl px-4 py-3 sm:block"><p className="text-sm font-semibold text-ivory">Understand first</p><p className="text-xs text-ivory/70">What each ceremony involves.</p></div>
            <div className="glass glass-dark float-slow absolute -right-3 top-8 hidden max-w-[12rem] !rounded-2xl px-4 py-3 sm:block"><p className="text-sm font-semibold text-ivory">One pandit</p><p className="text-xs text-ivory/70">Shri Janak Pandya.</p></div>
          </div>
        )}
      </section>

      <div className="marquee border-y border-ivory/10 py-4" aria-hidden="true">
        <div className="marquee-track font-serif text-lg text-ivory/55">
          {[...marquee, ...marquee].map((t, i) => <span key={i} className="flex items-center gap-11 whitespace-nowrap">{t}<span className="text-gold">✦</span></span>)}
        </div>
      </div>

      {/* Popular */}
      {picks.length > 0 && (
        <section className="pt-20" aria-labelledby="pop">
          <Reveal className="mx-auto max-w-7xl px-4 sm:px-6"><p className="eyebrow">Most asked about</p><h2 id="pop" className="title mt-2"><Kinetic text="Popular ceremonies" onScroll /></h2></Reveal>
          <Rail label="Popular ceremonies">
            {picks.map((s) => <div key={s.id} className="w-[18.5rem] sm:w-[21rem]"><ServiceTile s={s} imgId={svcImgs.get(svcImg(s.slug))} /></div>)}
          </Rail>
        </section>
      )}

      {/* Suggested for today: from the moon's phase, the lunar month and the weekday */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6" aria-labelledby="today">
        <p className="eyebrow">Suggested for today</p>
        <h2 id="today" className="title mt-2"><Kinetic text="What suits today" onScroll /></h2>
        <div className="mt-6"><Suspense fallback={<p className="text-ivory/60" role="status">Loading…</p>}><RecommendedRail day={istDay(new Date())} limit={4} /></Suspense></div>
        <Suspense fallback={null}><MoreForYou day={istDay(new Date())} /></Suspense>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6" aria-labelledby="how">
        <Reveal className="mx-auto max-w-2xl text-center"><div className="ornament"><span>✦</span></div><h2 id="how" className="title mt-5"><Kinetic text="Three calm steps" onScroll /></h2><p className="lead mt-3">One phone call, and nothing to pay online.</p></Reveal>
        <FlipSteps />
      </section>

      {/* Cities */}
      {cities.length > 0 && <section aria-labelledby="cities">
        <Reveal className="mx-auto max-w-7xl px-4 sm:px-6"><p className="eyebrow">Where we are</p><h2 id="cities" className="title mt-2"><Kinetic text="Cities" onScroll /></h2><p className="lead mt-3 max-w-2xl">Tell us your city when you call.</p></Reveal>
        <Rail label="Cities">
          {cities.map((c) => <CityTile key={c.id} slug={c.slug} name={c.name} imgId={img.get(`city:${c.slug}`)} />)}
        </Rail>
      </section>}

      {/* The pandit */}
      <section id="pandit" className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-24 pt-14 sm:px-6" aria-labelledby="pandit-h">
        <Reveal><div className="glass grid items-center gap-8 overflow-hidden p-6 sm:p-10 md:grid-cols-[1fr_1.1fr]">
          <div className="morph-frame overflow-hidden rounded-[1.5rem] bg-[radial-gradient(circle_at_50%_40%,rgba(233,154,36,0.45),rgba(101,28,50,0.55)_70%)]">
            <Image src="/janak-pandya.webp" alt="Shri Janak Pandya" width={690} height={630} sizes="(min-width: 768px) 440px, 90vw" className="h-auto w-full" />
          </div>
          <div className="text-center md:text-left">
          <p className="eyebrow">Your pandit</p>
          <h2 id="pandit-h" className="title mt-2"><Kinetic text="Shri Janak Pandya" onScroll /></h2>
          <p className="mt-4 text-ivory/75">All Puja, Homam, 16 Sanskar, Astrology and Vastu consultancy are booked with Shri Janak Pandya.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 md:justify-start"><Link href="/services" className="btn btn-saffron">Choose a ceremony</Link><CallButtons className="btn btn-glass" /></div>
          </div>
        </div></Reveal>
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="cinema min-h-[70vh] px-4 py-24 text-center text-ivory/70" role="status">Loading…</div>}>
      <HomeContent />
    </Suspense>
  );
}
