"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { buildOm, OM_CYCLE } from "@/lib/om-sound";

const KEY = "om-sound"; // remembers a visitor who switched it off
const LEVEL = 0.7;
const wanted = () => localStorage.getItem(KEY) !== "off";

/**
 * The Om that accompanies the whole website, with its on/off switch. Browsers allow sound only after a click, tap or
 * key press, so it begins with the first one; it waits for the intro to finish, rests while the tab is hidden, and
 * stays off the staff screens. It sits in the root layout, so it carries on across pages.
 */
export function OmSound() {
  const admin = usePathname()?.startsWith("/admin") ?? false;
  const [on, setOn] = useState(false);
  const toggle = useRef<() => void>(() => {});

  useEffect(() => {
    if (admin || !window.AudioContext) return;
    let ctx: AudioContext | null = null;
    let om: ReturnType<typeof buildOm> | null = null;
    let next = 0, audible = false;

    // brings sound and button into line with what the visitor wants and what the browser allows
    const sync = () => {
      if (!ctx || !om) return;
      const should = wanted() && ctx.state === "running" && !document.querySelector(".tunnel");
      if (should !== audible) {
        audible = should;
        om.master.gain.cancelScheduledValues(ctx.currentTime);
        om.master.gain.setTargetAtTime(should ? LEVEL : 0, ctx.currentTime, should ? 1.2 : 0.15);
      }
      if (should && ctx.currentTime >= next - 1) { next = Math.max(next, ctx.currentTime + 0.1); om.chant(next); next += OM_CYCLE; }
      setOn(should);
    };
    const start = () => {
      if (!wanted() || document.hidden) return;
      if (!ctx) { ctx = new AudioContext(); om = buildOm(ctx, ctx.destination); om.master.gain.value = 0; }
      ctx.resume().then(sync).catch(() => {});
    };
    toggle.current = () => {
      const off = audible;
      localStorage.setItem(KEY, off ? "off" : "on");
      if (off) sync(); else start();
    };
    const visibility = () => { if (document.hidden) ctx?.suspend().catch(() => {}); else if (ctx) start(); };
    const first = (e: Event) => { if (!(e.target as Element | null)?.closest?.(".om-switch")) start(); };

    document.addEventListener("pointerdown", first);
    document.addEventListener("keydown", first);
    document.addEventListener("visibilitychange", visibility);
    const timer = setInterval(sync, 500);
    return () => {
      clearInterval(timer);
      document.removeEventListener("pointerdown", first);
      document.removeEventListener("keydown", first);
      document.removeEventListener("visibilitychange", visibility);
      ctx?.close().catch(() => {});
      setOn(false);
    };
  }, [admin]);

  if (admin) return null;
  return (
    <button type="button" className="om-switch" data-on={on} aria-pressed={on} aria-label="Om meditation sound" title={on ? "Turn the Om sound off" : "Play the Om sound"} onClick={() => toggle.current()}>
      <span aria-hidden="true">ॐ</span>{on ? "Om on" : "Om off"}
    </button>
  );
}
