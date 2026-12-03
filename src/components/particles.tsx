"use client";
import { useEffect, useRef } from "react";

/** Golden embers drifting upwards over the page, like sparks from a lamp. Off for reduced motion. */
export function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // one soft dot, drawn once and then stamped (much cheaper than a shadow per particle)
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const g = dot.getContext("2d")!, glow = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    glow.addColorStop(0, "rgba(255,226,170,1)"); glow.addColorStop(0.3, "rgba(240,170,60,0.75)"); glow.addColorStop(1, "rgba(233,154,36,0)");
    g.fillStyle = glow; g.fillRect(0, 0, 32, 32);

    const seed = (y: number) => ({ x: Math.random() * innerWidth, y, r: 2 + Math.random() * 5, speed: 8 + Math.random() * 22, sway: Math.random() * Math.PI * 2, alpha: 0.25 + Math.random() * 0.5 });
    const bits = Array.from({ length: innerWidth < 700 ? 18 : 45 }, () => seed(Math.random() * innerHeight));
    const size = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = innerWidth * d; canvas.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    let last = performance.now(), frame = 0;
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const b of bits) {
        b.y -= b.speed * dt; b.sway += dt;
        if (b.y < -20) Object.assign(b, seed(innerHeight + 20));
        ctx.globalAlpha = b.alpha * (0.7 + 0.3 * Math.sin(b.sway * 3)); // gentle flicker
        const s = b.r * 2.4;
        ctx.drawImage(dot, b.x + Math.sin(b.sway) * 14 - s / 2, b.y - s / 2, s, s);
      }
      frame = requestAnimationFrame(draw); // browsers pause this in hidden tabs
    };
    size();
    window.addEventListener("resize", size);
    frame = requestAnimationFrame(draw);
    return () => { window.removeEventListener("resize", size); cancelAnimationFrame(frame); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="particles" />;
}
