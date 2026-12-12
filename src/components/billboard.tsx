"use client";
import { mediaUrl } from "@/lib/media";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { corsPictures, disintegrateBackdrop } from "@/lib/disintegrate";

export type Featured = { image: string; title: string; summary: string; category: string };

/**
 * Netflix-style billboard for a grid of ceremony cards: a large picture behind the top of the screen that follows
 * the card under the mouse or keyboard focus (on touch screens, the card in the middle of the screen).
 * Cards opt in with data-billboard and friends (see ServiceTile). Render <Backdrop> before and <Caption> inside
 * the page heading; both read the same selection.
 */
export function useFeatured(initial: Featured | null) {
  const [featured, setFeatured] = useState(initial);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (card: HTMLElement | null | undefined, wait: number) => {
      if (!card?.dataset.billboard) return;
      clearTimeout(timer);
      const { billboard: image, title = "", summary = "", category = "" } = card.dataset;
      // the pause stops the picture flickering while the mouse sweeps across the grid
      timer = setTimeout(() => {
        const picture = new Image();
        if (/^https?:\/\//.test(image)) picture.crossOrigin = "anonymous";
        picture.src = mediaUrl(image, 1600);
        picture.decode().catch(() => {}).then(() => { if (picture.crossOrigin) corsPictures.set(picture.src, picture); setFeatured({ image: image!, title, summary, category }); });
      }, wait);
    };
    const point = (e: Event) => show((e.target as Element | null)?.closest?.<HTMLElement>("[data-billboard]"), 140);
    document.addEventListener("pointerover", point);
    document.addEventListener("focusin", point);

    let observer: IntersectionObserver | undefined;
    if (window.matchMedia("(hover: none)").matches) {
      observer = new IntersectionObserver((entries) => entries.forEach((en) => en.isIntersecting && show(en.target as HTMLElement, 250)), { rootMargin: "-50% 0px -45% 0px" });
      document.querySelectorAll<HTMLElement>("[data-billboard]").forEach((card) => observer!.observe(card));
    }
    return () => { clearTimeout(timer); observer?.disconnect(); document.removeEventListener("pointerover", point); document.removeEventListener("focusin", point); };
  }, []);
  return featured;
}

/** The picture itself. When it changes, the previous one disintegrates over the next (or cross-fades). */
export function Backdrop({ image, className = "" }: { image?: string; className?: string }) {
  const [layers, setLayers] = useState(image ? [image] : []);
  if (image && layers[layers.length - 1] !== image) setLayers([...layers.slice(-1).filter((id) => id !== image), image]);
  const frame = useRef<HTMLDivElement>(null);
  // before the screen is repainted, so the new picture is never seen without the old one's grains over it
  const [from, to] = layers.length > 1 ? layers : [undefined, layers[0]];
  useLayoutEffect(() => {
    const box = frame.current, old = box?.firstElementChild as HTMLElement | null;
    if (!box || !old || !from) return;
    const stop = disintegrateBackdrop(box, old, mediaUrl(from, 1600));
    box.toggleAttribute("data-dust", !!stop);
    return stop ?? undefined;
  }, [from, to]);
  return (
    <div className={`billboard ${className}`} aria-hidden="true">
      <div ref={frame} className="billboard-frame">
        {layers.map((id) => <div key={id} className="billboard-picture" style={{ backgroundImage: `url(${mediaUrl(id, 1600)})` }} />)}
        <div className="billboard-shade" />
      </div>
    </div>
  );
}

/**
 * Home page: the pictures take turns on their own, like a Netflix trailer reel, until a ceremony card is pointed at;
 * from then on the background follows the cards. Place directly inside `.cinema`.
 */
export function HomeBillboard({ slides }: { slides: string[] }) {
  const pointed = useFeatured(null);
  const [turn, setTurn] = useState(0);
  const idle = !pointed;
  useEffect(() => {
    if (!idle || slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const next = new Image();
      next.src = mediaUrl(slides[(turn + 1) % slides.length], 1600);
      next.decode().catch(() => {}).then(() => setTurn((turn + 1) % slides.length));
    }, 4500);
    return () => clearInterval(timer);
  }, [idle, slides, turn]);
  return <Backdrop image={pointed?.image ?? slides[turn]} className="billboard-home" />;
}

export function Billboard({ initial, children }: { initial: Featured | null; children: React.ReactNode }) {
  const featured = useFeatured(initial);
  return (
    <>
      <Backdrop image={featured?.image} />
      <section className="billboard-head mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6">
        <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_1fr]">
          <div>{children}</div>
          {featured && (
            <div key={featured.image} className="billboard-caption hidden lg:block" aria-hidden="true">
              <p className="eyebrow">{featured.category}</p>
              <p className="mt-2 font-serif text-4xl leading-tight text-ivory">{featured.title}</p>
              <p className="mt-3 line-clamp-3 text-ivory/80">{featured.summary}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
