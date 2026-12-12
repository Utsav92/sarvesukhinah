"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { isConsultation } from "@/lib/consultations";

type Category = { slug: string; title: string };

/**
 * Header menu in the style of apple.com: a full-width sheet slides down when the mouse rests on "Categories",
 * with the names stacked in columns. Touch and keyboard users open it by tapping or pressing the button.
 */
export function CategoryMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mouse = useRef(false);
  const keyboard = useRef(false); // opened from the keyboard: a mouse that merely happens to rest on the page must not close it

  // Small delays, so brushing past the button does not open it and the trip down to the sheet does not close it.
  const later = (value: boolean, ms: number) => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(value), ms); };
  const set = (value: boolean) => { clearTimeout(timer.current); setOpen(value); };
  const hover = (e: PointerEvent, value: boolean, ms: number) => { if (e.pointerType === "mouse") later(value, ms); };
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const escape = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", outside); document.removeEventListener("keydown", escape); };
  }, [open]);

  const consultations = categories.filter((c) => isConsultation(c.slug));
  const ceremonies = categories.filter((c) => !isConsultation(c.slug));
  let order = 0; // each name arrives just after the one before
  const item = (href: string, title: string, big = false) => (
    <li key={href} className="cat-item break-inside-avoid" style={{ "--i": order++ } as React.CSSProperties}>
      <Link href={href} onClick={() => set(false)} className={`block py-1.5 text-ivory/85 transition-colors hover:text-saffron focus-visible:text-saffron ${big ? "font-serif text-2xl" : "text-[0.95rem] font-medium"}`}>{title}</Link>
    </li>
  );

  return (
    <div ref={ref} onPointerLeave={(e) => hover(e, false, 280)} onPointerEnter={(e) => { if (e.pointerType === "mouse" && open) set(true); }}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) set(false); }}>
      <button ref={button} type="button" aria-expanded={open} aria-controls="category-menu"
        onPointerDown={(e) => { mouse.current = e.pointerType === "mouse"; }}
        onPointerEnter={(e) => { keyboard.current = false; hover(e, true, 90); }}
        onClick={(e) => { keyboard.current = e.detail === 0; set(mouse.current && e.detail > 0 ? true : !open); }}
        className="flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-3 py-2.5 text-sm font-medium text-ivory hover:bg-ivory/15 sm:px-3.5 sm:py-1.5">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" className="size-6 sm:size-4"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        <span className="sr-only sm:not-sr-only">Categories</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`hidden transition-transform duration-300 sm:block ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>

      {/* positioned against the sticky header, so the sheet spans the whole width */}
      <div className="cat-shade" data-open={open} aria-hidden="true" onClick={() => set(false)} onPointerEnter={(e) => { if (!keyboard.current) hover(e, false, 280); }} />
      <div id="category-menu" className="cat-sheet" data-open={open} onPointerEnter={(e) => { if (e.pointerType === "mouse" && open) set(true); }}>
        <div className="min-h-0 overflow-hidden">
          <div className="mx-auto grid max-h-[calc(100dvh-9rem)] max-w-7xl gap-x-14 gap-y-6 overflow-y-auto overscroll-contain px-6 pb-9 pt-6 md:grid-cols-[minmax(14rem,1fr)_3fr]">
            <div>
              <p className="eyebrow mb-3">Consultations</p>
              <ul>{consultations.map((c) => item(`/services?category=${c.slug}`, c.title, true))}</ul>
              <ul className="mt-4 border-t border-ivory/10 pt-3">{item("/services", "All ceremonies")}</ul>
            </div>
            <div>
              <p className="eyebrow mb-3">Pujas &amp; ceremonies</p>
              <ul className="gap-x-10 sm:columns-2 lg:columns-3">{ceremonies.map((c) => item(`/services?category=${c.slug}`, c.title))}</ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
