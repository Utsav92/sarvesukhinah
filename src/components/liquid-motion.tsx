"use client";
import { useEffect, useRef } from "react";
import { burst } from "@/lib/burst";

const LIFE = 420; // ms a point of the trail lives

/**
 * A glowing, tapering motion trail behind the mouse, and a liquid splash and a burst of sparks where a
 * button, card or phone number is pressed.
 * Decoration only: off for reduced motion, and the trail is off on touch screens. Draws only while moving.
 */
export function LiquidMotion() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.querySelectorAll<SVGSVGElement>("svg.liquid-logo").forEach((logo) => logo.pauseAnimations());
  });
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const splash = (e: PointerEvent) => {
      const target = (e.target as Element | null)?.closest?.('a.tile, .btn, #category-menu a, a.glass-light, a.detail-card, a[href^="tel:"], .flip-toggle, .rail-btn');
      if (!target) return;
      // calls are how people book, so those get the biggest burst
      burst(e.clientX, e.clientY, target.matches('a[href^="tel:"]') ? { count: 26, reach: 110 } : undefined);
      const drop = document.createElement("span");
      drop.className = "liquid-splash";
      drop.setAttribute("aria-hidden", "true");
      drop.style.left = `${e.clientX}px`;
      drop.style.top = `${e.clientY}px`;
      drop.addEventListener("animationend", () => drop.remove());
      document.body.append(drop);
    };
    document.addEventListener("pointerdown", splash, { passive: true });

    let points: { x: number; y: number; t: number }[] = [], frame = 0;
    const size = () => {
      const d = window.devicePixelRatio || 1;
      canvas.width = innerWidth * d; canvas.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = () => {
      const now = performance.now();
      points = points.filter((p) => now - p.t < LIFE);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.lineCap = "round";
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i], fresh = 1 - (now - b.t) / LIFE;
        // a wide soft glow under a thin bright core
        for (const [width, colour, alpha] of [[22, "233,154,36", 0.16], [7, "245,190,90", 0.7]] as const) {
          ctx.strokeStyle = `rgba(${colour},${alpha * fresh})`;
          ctx.lineWidth = width * fresh;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      frame = points.length ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (!frame) frame = requestAnimationFrame(draw);
    };
    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", splash);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="motion-trail" />;
}
