"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Liquid page transition: on an in-site link click the next page rises up like liquid, led by a saffron wave
 * (styles under "Liquid transition" in globals.css). Browsers without view transitions, and people who ask
 * for reduced motion, get the normal instant navigation.
 */
export function LiquidTransition() {
  const router = useRouter();
  useEffect(() => {
    let running = false;
    const click = (e: MouseEvent) => {
      if (running || !document.startViewTransition || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const to = new URL(a.href), from = location.pathname + location.search;
      // Only real page changes: not phone/external links, in-page anchors or files.
      if (to.origin !== location.origin || to.pathname + to.search === from || /^\/(media|api)\//.test(to.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      e.preventDefault(); // next/link sees this and leaves the navigation to us
      running = true;
      const wave = document.createElement("div");
      wave.className = "liquid-wave";
      wave.setAttribute("aria-hidden", "true");
      const transition = document.startViewTransition(() => new Promise<void>((done) => {
        router.push(to.pathname + to.search + to.hash);
        const started = Date.now();
        const wait = () => {
          const loading = [...document.querySelectorAll<HTMLElement>('#main [role="status"]')].some((el) => el.getClientRects().length > 0);
          if ((location.pathname + location.search !== from && !loading) || Date.now() - started > 2500) {
            document.body.append(wave);
            done();
          } else setTimeout(wait, 40); // timers, not animation frames: rendering is paused here
        };
        setTimeout(wait, 40);
      }));
      const end = () => { wave.remove(); running = false; };
      transition.ready.catch(() => {}); // a skipped animation is fine; the navigation still happens
      transition.finished.then(end, end);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [router]);
  return null;
}
