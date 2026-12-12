import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/auth";
import { logout } from "@/app/login/actions";
import { HeaderShell } from "@/components/fx";
import { HeaderPhones, PhoneLinks } from "@/components/phones";
import { REGIONS } from "@/lib/currency";
import { getRegion } from "@/lib/region";
import { setRegion } from "@/app/region-action";
import { CategoryMenu } from "@/components/category-menu";
import { LiquidLogo } from "@/components/liquid-logo";
import { SocialLinks } from "@/components/social-links";

async function AuthLinks() {
  await connection(); // session is per-request; opt out of prerendering
  const session = await auth();
  if (!session?.user) {
    return (<>
      <HeaderPhones />
    </>);
  }
  return (<>
    <HeaderPhones />
    <Link href="/account" className="nav-link">Account</Link>
    <form action={logout}><button className="btn btn-glass !px-4 !py-2 text-sm">Sign out</button></form>
  </>);
}

async function RegionSwitch() {
  const current = await getRegion();
  return (
    <form action={setRegion} aria-label="Country" className="flex items-center gap-0.5 rounded-full border border-ivory/15 bg-ivory/5 p-0.5 text-xs">
      {REGIONS.map((r) => (
        <button key={r.code} name="region" value={r.code} aria-pressed={r.code === current} title={r.label}
          className={`rounded-full px-2 py-1 font-medium transition-colors ${r.code === current ? "bg-saffron text-ink" : "text-ivory/70 hover:text-ivory"}`}>
          <span aria-hidden="true">{r.flag}</span><span className="hidden sm:inline"> {r.code}</span><span className="sr-only sm:hidden">{r.code}</span>
        </button>))}
    </form>
  );
}

async function Categories() {
  const categories = await db.category.findMany({ where: { services: { some: { status: { not: "ARCHIVED" } } } }, orderBy: { sort: "asc" }, select: { slug: true, title: true } }).catch(() => []);
  return <CategoryMenu categories={categories} />;
}

/** Only India has a list of cities, so US and UK visitors are not offered the link. */
async function CitiesLink() {
  return (await getRegion()) === "IN" ? <Link href="/cities/mumbai" className="nav-link hidden sm:inline">Cities</Link> : null;
}

export function Header() {
  return (
    <HeaderShell>
      <div className="bar-inner mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2 sm:gap-y-2.5 sm:px-6 sm:py-3.5">
        <div className="flex items-center gap-2 sm:gap-4">
        <Suspense fallback={null}><Categories /></Suspense>
        <Link href="/" className="group flex items-center gap-2.5" aria-label="SarveSukhinah home">
          <LiquidLogo className="size-6 transition-transform duration-500 sm:size-9 group-hover:scale-110" />
          <Image src="/sarve-emblem.webp" alt="" width={204} height={240} unoptimized priority className="-my-1 h-8 w-auto shrink-0 transition-transform duration-500 group-hover:scale-110 sm:h-12" />
          <span className="font-serif text-[1.15rem] font-medium tracking-tight text-ivory sm:text-[1.6rem]">SarveSukhinah</span>
        </Link>
        </div>
        <nav aria-label="Primary" className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-1 whitespace-nowrap text-xs font-medium sm:flex-wrap sm:gap-x-4 sm:text-sm sm:ml-auto sm:w-auto sm:justify-end sm:gap-x-7">
          <Link href="/services" className="nav-link hidden sm:inline">Services</Link>
          <Link href="/recommendations" className="nav-link hidden md:inline">Auspicious days</Link>
          <Link href="/seva" className="nav-link hidden sm:inline">Seva</Link>
          <Link href="/library" className="nav-link"><span className="sm:hidden">Library</span><span className="hidden sm:inline">Divine Library</span></Link>
          <Suspense fallback={null}><CitiesLink /></Suspense>
          <Suspense fallback={null}><RegionSwitch /></Suspense>
          <Suspense fallback={null}><AuthLinks /></Suspense>
        </nav>
      </div>
    </HeaderShell>
  );
}

export async function Footer() {
  const c = await db.companySettings.findUnique({ where: { id: 1 } }).catch(() => null);
  const confirmed = c?.detailsConfirmed;
  const legal = await db.legalPage.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, title: true }, orderBy: { title: "asc" } }).catch(() => []);
  return (
    <footer className="relative overflow-hidden bg-ink text-ivory">
      <div className="hairline" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-2.5"><LiquidLogo /><span className="font-serif text-2xl text-ivory">SarveSukhinah</span></div>
          <p className="mt-3 max-w-xs text-sm text-ivory/65">Traditional rituals with Shri Janak Pandya.</p>
        </div>
        <nav aria-label="Explore" className="text-sm">
          <p className="eyebrow mb-3">Explore</p>
          <ul className="space-y-2 text-ivory/75"><li><Link className="link-u" href="/services">All ceremonies</Link></li><li><Link className="link-u" href="/#pandit">Shri Janak Pandya</Link></li><li><Link className="link-u" href="/recommendations">Auspicious days</Link></li><li><Link className="link-u" href="/seva">Charity &amp; Seva</Link></li><li><Link className="link-u" href="/library">Divine Library</Link></li></ul>
        </nav>
        <div className="text-sm text-ivory/65">
          <p className="eyebrow mb-3">Company</p>
          <p className="mb-2">To arrange a puja or consultation, call Shri Janak Pandya: <PhoneLinks className="font-semibold text-ivory underline" /></p>
          <div className="mb-4"><SocialLinks /></div>
          <p>SarveSukhinah is operated by {c?.legalName ?? "Sarve Sukhinah BeHappy Private Limited"}.</p>
          {confirmed && c?.registeredAddress && <p className="mt-1">{c.registeredAddress}</p>}
          {confirmed && c?.cin && <p>CIN: {c.cin}</p>}
          {confirmed && c?.gstin && <p>GSTIN: {c.gstin}</p>}
          {confirmed && c?.supportEmail && <p>Support: {c.supportEmail}</p>}
          {confirmed && c?.grievanceOfficer && <p>Grievance officer: {c.grievanceOfficer}</p>}
        </div>
      </div>
      <p className="mx-auto max-w-7xl px-4 pb-8 text-xs text-ivory/45 sm:px-6">Apart from the portrait of Shri Janak Pandya, images on this site are illustrative and do not depict real individuals. <Link href="/credits" className="underline">Credits</Link></p>
      <p className="mx-auto max-w-7xl px-4 pb-8 text-xs text-ivory/45 sm:px-6">© 2026 {c?.legalName ?? "Sarve Sukhinah BeHappy Private Limited"}. All rights reserved. The design, code, text, images and Divine Library compilation of this website may not be copied, scraped, republished or used to train AI systems without written permission. <Link href="/credits#rights" className="underline">Copyright &amp; licences</Link></p>
      {legal.length > 0 && <nav aria-label="Legal" className="mx-auto max-w-7xl px-4 pb-10 text-sm sm:px-6"><ul className="flex flex-wrap gap-x-6 gap-y-1 text-ivory/60">{legal.map((l) => <li key={l.slug}><Link href={`/legal/${l.slug}`} className="link-u">{l.title}</Link></li>)}</ul></nav>}
    </footer>
  );
}
