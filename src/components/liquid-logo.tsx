import { useId } from "react";

// The flame's shapes. All use the same commands, so the browser can melt one into the next.
const FLAME = [
  "M16 3C18.8 6.4 20.4 8.9 20.4 11.3C20.4 13.7 18.4 15.7 16 15.7C13.6 15.7 11.6 13.7 11.6 11.3C11.6 8.9 13.2 6.4 16 3Z",
  "M17.6 2.2C17.8 6 21.2 8.2 20.8 11.6C20.4 14 18.4 15.7 16 15.7C13.4 15.7 11.2 13.9 11.2 11.2C11.4 8 15.8 6.8 17.6 2.2Z",
  "M15.8 4.4C19.6 6.8 21.2 8.6 21.2 11C21.2 13.9 18.8 15.7 16 15.7C13.2 15.7 10.8 13.9 10.8 11C10.8 8.6 12.6 7 15.8 4.4Z",
  "M14.3 2.4C16.4 6.8 20.6 8 20.8 11.4C20.8 14 18.6 15.7 16 15.7C13.6 15.7 11.6 14 11.2 11.6C10.8 8.4 14.2 6 14.3 2.4Z",
];
const BOWL = "M4 19.5c3.3-1.6 7-1.2 12 2.2 5-3.4 8.7-3.8 12-2.2-.6 5-5.4 8.7-12 8.7S4.6 24.5 4 19.5Z";
// one wave every 8 units, wide enough to slide one length and repeat without a seam
const wave = (y: number) => `M-8 ${y}q2-1.8 4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0t4 0V32H-8Z`;
const ease = "0.4 0 0.6 1";
const morph = (shapes: string[], seconds: number) => (
  <animate attributeName="d" dur={`${seconds}s`} repeatCount="indefinite" calcMode="spline" keySplines={shapes.map(() => ease).join(";")} values={[...shapes, shapes[0]].join(";")} />
);

/** The SarveSukhinah diya as a liquid mark: the flame flows from shape to shape and oil sloshes in the lamp. */
export function LiquidLogo({ className = "" }: { className?: string }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg className={`liquid-logo ${className}`} width="36" height="36" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f3c77a" /><stop offset="1" stopColor="#e99a24" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#e8761a" /><stop offset="0.55" stopColor="#f5a92e" /><stop offset="1" stopColor="#ffe2a8" /></linearGradient>
        <clipPath id={`${id}c`}><path d={BOWL} /></clipPath>
      </defs>

      {/* flame: a glowing outer drop and a bright core, melting at different speeds */}
      <g className="logo-glow">
        <path d={FLAME[0]} fill={`url(#${id}f)`}>{morph(FLAME, 2.4)}</path>
        <g transform="translate(16 15) scale(0.5) translate(-16 -15)"><path d={FLAME[2]} fill="#fff1cf" opacity="0.9">{morph([FLAME[2], FLAME[3], FLAME[0], FLAME[1]], 1.7)}</path></g>
      </g>
      {/* a droplet of light that lifts off the tip */}
      <circle className="logo-drop" cx="16" cy="4" r="1.1" fill="#ffd98f" />

      {/* oil in the lamp: two waves sliding past each other */}
      <g clipPath={`url(#${id}c)`}>
        <path className="logo-wave-back" d={wave(22.6)} fill="#b8641a" opacity="0.75" />
        <path className="logo-wave" d={wave(23.6)} fill={`url(#${id}g)`} />
      </g>
      <path d={BOWL} stroke={`url(#${id}g)`} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
