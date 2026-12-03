import { Kinetic } from "@/components/kinetic";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { approvedImages } from "@/lib/site-images";
import { PhoneLinks } from "@/components/phones";
import { Backdrop } from "@/components/billboard";

export async function generateMetadata({ params }: PageProps<"/cities/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await db.city.findUnique({ where: { slug } });
  if (!c) return {};
  return { title: `Pujas and ceremonies in ${c.name}`, description: `Explore pujas and ceremonies for ${c.name} and call Shri Janak Pandya to arrange them.`, alternates: { canonical: `/cities/${c.slug}` } };
}

async function CityPageContent({ params }: PageProps<"/cities/[slug]">) {
  const { slug } = await params;
  const city = await db.city.findUnique({ where: { slug } });
  if (!city) notFound();
  const imgId = (await approvedImages([`city:${city.slug}`])).get(`city:${city.slug}`);
  return (
    <div className="cinema min-h-[80vh]">
      <Backdrop image={imgId} />
      <div className="billboard-head detail-head mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="max-w-2xl">
          <p className="eyebrow">{city.state}</p>
          <h1 className="display mt-3 !text-[clamp(2.2rem,5vw,4.2rem)]"><Kinetic text={`Pujas in ${city.name}`} /></h1>
          <p className="lead mt-6">To arrange a ceremony in {city.name}, call Shri Janak Pandya on <PhoneLinks />.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href="/services" className="btn btn-saffron">Explore ceremonies</Link><Link href="/#pandit" className="btn btn-glass">About your pandit</Link></div>
        </div>
      </div>
    </div>
  );
}

export default function CityPage(props: PageProps<"/cities/[slug]">) {
  return (
    <Suspense fallback={<div className="cinema min-h-[60vh] px-4 py-24 text-center text-ivory/70" role="status">Loading…</div>}>
      <CityPageContent {...props} />
    </Suspense>
  );
}
