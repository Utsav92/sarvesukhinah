import Link from "next/link";
import { SiteImage } from "@/components/site-image";

type Svc = { id: string; slug: string; title: string; status: string; summary: string; category: { slug: string; title: string } };

/** Poster-style ceremony card: image on top, details beneath. Prices are not shown anywhere (owner). Exactly ONE link (the whole card) when published. */
export function ServiceTile({ s, imgId, className = "" }: { s: Svc; imgId?: string; className?: string }) {
  const published = s.status === "PUBLISHED";
  // picked up by the billboard behind the top of the Services page
  const billboard = imgId ? { "data-billboard": imgId, "data-title": s.title, "data-category": s.category.title, "data-summary": published ? s.summary : "" } : {};
  const body = (
    <>
      <div className="tile-img">
        {imgId && <SiteImage id={imgId} sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 85vw" />}
        <span className="tile-sheen" aria-hidden="true" />
      </div>
      <div className="p-5">
        <p className="eyebrow !text-[0.66rem]">{s.category.title}</p>
        <h2 className="mt-1.5 font-serif text-[1.35rem] leading-snug text-ivory">{s.title}</h2>
        {published ? <p className="mt-2 line-clamp-2 text-sm text-ivory/70">{s.summary}</p> : <p className="mt-2 text-sm text-ivory/50">Details coming soon.</p>}
        {s.category.slug === "muhurat" && <p className="mt-3 border-t border-ivory/15 pt-3 text-sm font-semibold text-[#f3c77a]">Free consultation</p>}
      </div>
    </>
  );
  return published
    ? <Link href={`/services/${s.slug}`} className={`tile ${className}`} {...billboard}>{body}</Link>
    : <div className={`tile hoverable ${className}`} {...billboard}>{body}</div>;
}

export function CityTile({ slug, name, imgId }: { slug: string; name: string; imgId?: string }) {
  return (
    <Link href={`/cities/${slug}`} className="tile w-[15rem]" {...(imgId ? { "data-billboard": imgId, "data-title": name } : {})}>
      <div className="tile-img">{imgId && <SiteImage id={imgId} sizes="240px" />}<span className="tile-sheen" aria-hidden="true" /></div>
      <div className="flex items-center justify-between p-4">
        <p className="font-serif text-lg text-ivory">{name}</p>
      </div>
    </Link>
  );
}
