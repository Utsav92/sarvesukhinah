"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { burst } from "@/lib/burst";
import { mediaUrl } from "@/lib/media";

/** True when the site has just been opened or refreshed, as opposed to Back/Forward or a full page load from within it. */
function justOpened() {
  const type = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
  return type === "reload" || (type !== "back_forward" && !document.referrer.startsWith(`${location.origin}/`));
}

// 13 rings of 4 pictures make the walls of the tunnel.
const RINGS = 13, PER_RING = 4, DEPTH = 650;

/**
 * Starting screen: a flight through a tunnel of deity pictures. It plays every time the site is opened or
 * refreshed (it sits in the root layout, so not when moving between pages). It ends on the page that was opened, so
 * opening the site shows the home page. Can be skipped, and never plays for people who ask for reduced motion, or in
 * the admin screens.
 */
export function IntroTunnel({ images }: { images: string[] }) {
  const [phase, setPhase] = useState<"loading" | "flying" | "leaving" | "done">("loading");
  const root = useRef<HTMLDivElement>(null);
  const skip = useRef<HTMLButtonElement>(null);

  // before the first paint: returning to the home page must not flash the intro
  useLayoutEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (!justOpened() || location.pathname.startsWith("/admin") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPhase("done");
  }, []);

  const leave = useCallback(() => setPhase((p) => (p === "done" ? p : "leaving")), []);

  const playing = phase !== "done";
  useEffect(() => {
    if (!playing) return;
    document.documentElement.style.overflow = "hidden";
    skip.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    document.addEventListener("keydown", key);
    return () => { document.documentElement.style.overflow = ""; document.removeEventListener("keydown", key); };
  }, [playing, leave]);

  // take off once the pictures are ready (or after 1.2s on a slow connection)
  useEffect(() => {
    if (phase !== "loading") return;
    let live = true;
    const go = () => { if (live) setPhase((p) => (p === "loading" ? "flying" : p)); };
    const timer = setTimeout(go, 1200);
    Promise.all([...(root.current?.querySelectorAll("img") ?? [])].map((i) => i.decode().catch(() => {}))).then(go);
    return () => { live = false; clearTimeout(timer); };
  }, [phase]);

  useEffect(() => {
    if (phase !== "leaving") return;
    const timer = setTimeout(() => { setPhase("done"); burst(innerWidth / 2, innerHeight / 2, { count: 48, reach: Math.min(innerWidth, innerHeight) * 0.6 }); }, 650);
    return () => clearTimeout(timer);
  }, [phase]);

  if (!playing) return null;
  return (
    <div ref={root} className={`tunnel tunnel-${phase}`} role="dialog" aria-modal="true" aria-label="Welcome to SarveSukhinah">
      <div className="tunnel-view" aria-hidden="true">
        <div className="tunnel-world" style={{ "--travel": `${RINGS * DEPTH}px` } as React.CSSProperties} onAnimationEnd={(e) => e.animationName === "tunnel-fly" && leave()}>
          {Array.from({ length: RINGS * PER_RING }, (_, i) => {
            const ring = Math.floor(i / PER_RING);
            const angle = ((i % PER_RING) / PER_RING + (ring % 2) / (PER_RING * 2)) * Math.PI * 2 + ring * 0.12;
            const x = Math.cos(angle), y = Math.sin(angle);
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={mediaUrl(images[i % images.length], 480)} alt="" className="tunnel-tile"
                style={{ transform: `translate(-50%, -50%) translate3d(${(x * 36).toFixed(2)}vw, ${(y * 36).toFixed(2)}vh, ${-(ring + 1) * DEPTH}px) rotateY(${(-x * 42).toFixed(1)}deg) rotateX(${(y * 42).toFixed(1)}deg)` }} />
            );
          })}
        </div>
      </div>
      <div className="tunnel-glow" aria-hidden="true" />
      <p className="tunnel-name">SarveSukhinah<span>Traditional rituals with Shri Janak Pandya</span></p>
      <button ref={skip} type="button" className="btn btn-glass tunnel-skip" onClick={leave}>Skip intro</button>
    </div>
  );
}
