"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Cursor-follow spotlight for every .glass / .glass-light surface (one delegated listener, no per-card JS). */
export function GlassFx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.matchMedia("(pointer: coarse)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>(".glass, .glass-light");
      if (!el) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => { document.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return null;
}

/** Fades/slides content in as it scrolls into view. Content is fully visible without JS and for reduced motion. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92) return; // already on screen: don't hide it
    el.classList.add("reveal-pre");
    el.style.setProperty("--d", `${delay}ms`);
    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.remove("reveal-pre"); el.classList.add("reveal-in"); io.disconnect(); } }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    io.observe(el);
    // Never leave content hidden if this effect is torn down before it was seen (React may re-run it).
    return () => { io.disconnect(); el.classList.remove("reveal-pre"); };
  }, [delay]);
  return <div ref={ref} className={className}>{children}</div>;
}

/** Horizontal, snap-scrolling row with glass arrow buttons (Netflix-style). Swipe on touch; keyboard focusable. */
export function Rail({ children, label, fade = true }: { children: ReactNode; label: string; fade?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const by = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * Math.max(320, ref.current.clientWidth * 0.8), behavior: "smooth" });
  return (
    <div className={`rail-wrap ${fade ? "rail-fade" : ""}`}>
      <button type="button" className="rail-btn left" aria-label={`Scroll ${label} left`} onClick={() => by(-1)}><Chevron dir="left" /></button>
      <div ref={ref} className="rail" role="region" aria-label={label} tabIndex={0}>{children}</div>
      <button type="button" className="rail-btn right" aria-label={`Scroll ${label} right`} onClick={() => by(1)}><Chevron dir="right" /></button>
    </div>
  );
}
const Chevron = ({ dir }: { dir: "left" | "right" }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{dir === "left" ? <path d="M15 5l-7 7 7 7" /> : <path d="M9 5l7 7-7 7" />}</svg>
);

/** Sticky glass header that tightens once the page scrolls. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const on = () => ref.current?.setAttribute("data-scrolled", String(window.scrollY > 24));
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return <header ref={ref} className="glass-bar" data-scrolled="false">{children}</header>;
}
