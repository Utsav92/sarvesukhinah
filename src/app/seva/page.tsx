import { Kinetic } from "@/components/kinetic";
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { SiteImage } from "@/components/site-image";
import { approvedImages } from "@/lib/site-images";
import { HomeBillboard } from "@/components/billboard";
import { CallButtons } from "@/components/phones";

export const metadata: Metadata = { title: "Charity & Seva", description: "Offer seva toward temple development, education, sculpting of gods and goddesses, sacred art and training for pandits." };

async function SevaContent() {
  await connection();
  const causes = await db.sevaCause.findMany({ where: { active: true }, orderBy: { sort: "asc" } });
  const img = await approvedImages(["seva:hero", ...causes.map((c) => `seva:${c.slug}`)]);
  return (
    <div className="cinema min-h-screen">
      <HomeBillboard slides={["seva:hero", ...causes.map((c) => `seva:${c.slug}`)].flatMap((k) => img.get(k) ?? [])} />
      <section>
        <div className="mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pt-28">
          <p className="eyebrow">Charity &amp; Seva</p>
          <h1 className="display mt-3 !text-[clamp(2.4rem,6vw,5rem)]"><Kinetic text="Give with devotion" /></h1>
          <p className="lead mt-4 max-w-2xl">Offer seva toward temple development, education, the sculpting of gods and goddesses, sacred art, and training for pandits. To offer seva toward any of these causes, call Shri Janak Pandya.</p>
        </div>
      </section>

      <section aria-labelledby="causes" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <h2 id="causes" className="font-serif text-3xl text-ivory">What your seva supports</h2>
        <ul className="grid-dim mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {causes.map((c) => (
            <li key={c.id} className="tile" data-billboard={img.get(`seva:${c.slug}`)} data-title={c.title}>
              <div className="tile-img">{img.get(`seva:${c.slug}`) && <SiteImage id={img.get(`seva:${c.slug}`)!} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 90vw" />}<span className="tile-sheen" aria-hidden="true" /></div>
              <div className="p-5"><h3 className="font-serif text-xl text-ivory">{c.title}</h3><p className="mt-2 text-sm text-ivory/75">{c.description}</p></div>
            </li>))}
        </ul>
      </section>

      <section aria-labelledby="give" className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <div className="glass p-6 sm:p-8">
          <h2 id="give" className="font-serif text-3xl text-ivory">Offer your seva</h2>
          <p className="mt-2 text-sm text-ivory/70">Call Shri Janak Pandya and he will guide you personally.</p>
          <div className="mt-5 flex flex-wrap gap-3"><CallButtons className="btn btn-saffron" /></div>
        </div>
      </section>
    </div>
  );
}

export default function SevaPage() {
  return <Suspense fallback={<div className="cinema min-h-[70vh] px-4 py-24 text-center text-ivory/70" role="status">Loading…</div>}><SevaContent /></Suspense>;
}
