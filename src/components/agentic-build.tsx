"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

// the parts a page is "built" from, top to bottom, with the label the builder gives each
const PARTS: [string, string][] = [
  ["#main .eyebrow", "label"], ["#main h1", "heading"], ["#main .lead", "text"], ["#main form.glass", "search"],
  ["#main .flip-in", "counter"], ["#main .glass.relative", "picture"], ["#main ul.grid-dim > li", "card"], ["#main .detail-card:not(a)", "panel"],
];
const STEP = 170;

/**
 * "Agentic build": on arriving at any public page, its visible parts assemble as if an agent were laying them out. A pointer
 * moves to each place, a blueprint outline is drawn and labelled, then the real content fills it. Decoration only:
 * over in about two seconds, ignores the mouse, and is skipped for people who ask for reduced motion.
 */
export function AgenticBuild() {
  const path = usePathname();
  useEffect(() => {
    if (path?.startsWith("/admin") || path?.startsWith("/library") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (ms: number, run: () => void) => timers.push(setTimeout(run, ms));
    let layer: HTMLDivElement | null = null;
    const hidden: HTMLElement[] = [];
    const clear = () => { layer?.remove(); hidden.forEach((el) => el.classList.remove("building", "built")); };

    const build = (tries: number) => {
      // wait for the intro, page transition and loading placeholder to finish
      const busy = document.querySelector(".tunnel, .liquid-wave") || [...document.querySelectorAll<HTMLElement>('#main [role="status"]')].some((el) => el.getClientRects().length);
      if (busy) { if (tries < 80) later(250, () => build(tries + 1)); return; }
      const found: { el: HTMLElement; label: string; box: DOMRect }[] = [];
      for (const [selector, label] of PARTS) for (const el of document.querySelectorAll<HTMLElement>(selector)) {
        const box = el.getBoundingClientRect();
        if (box.width > 30 && box.height > 8 && box.top < innerHeight - 40 && box.bottom > 80) found.push({ el, label, box });
      }
      found.sort((a, b) => a.box.top - b.box.top || a.box.left - b.box.left);
      const parts = found.slice(0, 10);
      if (!parts.length) return;

      layer = document.createElement("div");
      layer.className = "agent-layer";
      layer.setAttribute("aria-hidden", "true");
      layer.innerHTML = '<div class="agent-status"><b></b><span>Building page…</span></div><div class="agent-cursor"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M3 2l7 19 3-8 8-3z"/></svg><em>agent</em></div>';
      document.body.append(layer);
      const cursor = layer.querySelector<HTMLElement>(".agent-cursor")!, status = layer.querySelector<HTMLElement>(".agent-status span")!;
      parts.forEach(({ el }) => { el.classList.add("building"); hidden.push(el); });
      parts.forEach(({ el, label, box }, i) => {
        later(i * STEP, () => {
          cursor.style.transform = `translate(${box.right - 14}px, ${box.bottom - 12}px)`;
          status.textContent = `Building ${label}… ${i + 1}/${parts.length}`;
          const outline = document.createElement("div");
          outline.className = "agent-box";
          outline.dataset.label = label;
          Object.assign(outline.style, { left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px` });
          layer?.append(outline);
        });
        later(i * STEP + 320, () => { el.classList.remove("building"); el.classList.add("built"); });
      });
      later(parts.length * STEP + 350, () => { status.textContent = "Page ready ✓"; });
      later(parts.length * STEP + 1100, clear);
    };
    later(60, () => build(0));
    // scrolling means the visitor wants the page now, and the outlines would no longer line up
    const stop = () => { if (!layer) return; timers.forEach(clearTimeout); clear(); };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("pointerdown", stop, { passive: true });
    return () => {
      timers.forEach(clearTimeout); clear();
      window.removeEventListener("wheel", stop); window.removeEventListener("touchmove", stop); window.removeEventListener("pointerdown", stop);
    };
  }, [path]);
  return null;
}
