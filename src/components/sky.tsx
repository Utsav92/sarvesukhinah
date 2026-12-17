"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { viewFor, type Detail } from "@/components/sky-detail";
import { Body, GeoVector } from "astronomy-engine";
import dynamic from "next/dynamic";
import type { CosmosItem } from "@/components/sky-cosmos";

const GAIA = [["nebulae", "Nebulae"], ["systems", "Extra-solar systems"], ["candidates", "Exoplanet candidates"], ["dr4-1m", "Gaia DR4 1M"], ["dr4-4m", "Gaia DR4 4M"], ["dr4-14m", "Gaia DR4 14M"], ["dr4-856m", "Gaia 856M"], ["photdist", "Photometric distances"], ["ruwe", "RUWE"], ["clusters", "Star clusters"], ["nearby", "Galaxy catalogue"], ["pulsars", "Pulsars"], ["oort", "Oort cloud"], ["sso", "Asteroids & SSO"], ["meshes", "Dust & gas in 3D"], ["craft", "Missions & spacecraft"], ["hires", "Planets & moons in 4K"], ["vt", "Moon terrain"], ["volumes", "Aurora"], ["dr4-2m", "Gaia DR4 2M"], ["bright-11m", "Gaia DR4 Bright 11M"], ["hipparcos", "Hipparcos"], ["cns5", "Nearby stars (CNS5)"], ["gcns", "Gaia nearby stars"], ["whitedwarfs", "White dwarfs"], ["variables", "Pulsating stars"], ["gd1", "GD-1 star stream"], ["mwsc", "Clusters (MWSC)"], ["ocdr2", "Open clusters (DR2)"], ["quasars", "Gaia quasars"]] as const;
const Cosmos = dynamic(() => import("@/components/sky-cosmos"), { ssr: false });
const COSMOS = [["solar", "Sun & orbits"], ["suns", "Different suns"], ["stars", "All stars"], ["constellations", "Constellations"], ["exoplanets", "Exoplanets"], ["climates", "Planet climates (ExoPlaSim)"], ["satellites", "Satellites"], ["asteroids", "Asteroids"], ["blackholes", "Black holes"], ["wormholes", "Wormholes"], ["galaxy", "Our galaxy"], ["universe", "Universe"]] as const;

const Sky3D = dynamic(() => import("@/components/sky-3d"), { ssr: false });

type V = [number, number, number];
export type Mark = { id: string; name: string; group: string; western: string; p: V; mag?: number; ly?: number; color?: string; au?: number };
const GROUPS = [["graha", "Navagraha"], ["nakshatra", "Nakshatras"], ["rishi", "Saptarishi"], ["other", "More"]] as const;
const DEITY = "Ashvini Kumaras|Yama|Agni|Brahma|Soma|Rudra|Aditi|Brihaspati|the Nagas|the Pitrs|Bhaga|Aryaman|Savitr|Tvashtr|Vayu|Indra and Agni|Mitra|Indra|Nirriti|Apas|the Vishvedevas|Vishnu|the Vasus|Varuna|Aja Ekapada|Ahir Budhnya|Pushan".split("|");
const rad = Math.PI / 180;

function grahas(date: Date): Mark[] {
  const list: [string, string, Body, string][] = [["Surya", "Sun", Body.Sun, "#ffd34d"], ["Chandra", "Moon", Body.Moon, "#e8edf5"], ["Mangala", "Mars", Body.Mars, "#ff6a4d"], ["Budha", "Mercury", Body.Mercury, "#7fdc8a"], ["Guru", "Jupiter", Body.Jupiter, "#f2a93b"], ["Shukra", "Venus", Body.Venus, "#ffc2e2"], ["Shani", "Saturn", Body.Saturn, "#8aa2ff"]];
  const out: Mark[] = list.map(([name, western, body, color]) => {
    const v = GeoVector(body, date, true), au = Math.hypot(v.x, v.y, v.z);
    return { id: western, name, western, group: "graha", color, au, p: [v.x / au, v.y / au, v.z / au] };
  });
  // Mean ascending node of the Moon, on the ecliptic, turned into equatorial coordinates.
  const T = (date.getTime() / 86400000 + 2440587.5 - 2451545) / 36525;
  const L = (125.04452 - 1934.136261 * T - 1.397 * T) * rad, e = 23.4393 * rad;
  const n: V = [Math.cos(L), Math.sin(L) * Math.cos(e), Math.sin(L) * Math.sin(e)];
  out.push({ id: "rahu", name: "Rahu", western: "Moon's north node", group: "graha", color: "#b58cff", p: n });
  out.push({ id: "ketu", name: "Ketu", western: "Moon's south node", group: "graha", color: "#c9a27e", p: [-n[0], -n[1], -n[2]] });
  return out;
}
const tint = (ci: number) => ci < 0 ? "#a9c4ff" : ci < 0.4 ? "#dbe6ff" : ci < 0.8 ? "#fff6e8" : ci < 1.3 ? "#ffdcae" : "#ffb98a";

const noop = () => {};
const never = () => noop;
// + and − work by sending the model the same event the mouse wheel does, so they suit every kind of view.
function zoom(e: React.MouseEvent<HTMLButtonElement>, deltaY: number) {
  const root = e.currentTarget.closest('[role="dialog"], [data-aj-box]');
  const canvas = [...(root?.querySelectorAll("canvas") ?? [])].find((c) => c.offsetParent && !c.closest("aside") && c.closest('[role="dialog"], [data-aj-box]') === root);
  if (!canvas) return;
  const r = canvas.getBoundingClientRect();
  canvas.dispatchEvent(new WheelEvent("wheel", { deltaY, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true, cancelable: true }));
}
function Zoom({ className }: { className: string }) {
  const style = "grid h-10 w-10 place-items-center text-2xl leading-none text-[#f5f5f7] hover:bg-white/15 active:bg-white/25";
  return <div className={`absolute z-10 flex flex-col divide-y divide-white/15 overflow-hidden rounded-2xl border border-white/15 bg-[#1c1c1e]/80 backdrop-blur-xl ${className}`}>
    <button type="button" aria-label="Zoom in" title="Zoom in" className={style} onClick={(e) => zoom(e, -320)}>+</button>
    <button type="button" aria-label="Zoom out" title="Zoom out" className={style} onClick={(e) => zoom(e, 320)}>−</button>
  </div>;
}
// history.back() is asynchronous: a close-up opened before it lands must wait, or the late popstate would close it.
const nav = { leaving: false, queued: null as Detail | null };

export function Sky() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const cam = useRef({ p: [0, 0, 0] as V, yaw: 68 * rad, pitch: 16 * rad, fov: 70 * rad });
  const goal = useRef<{ yaw: number; pitch: number; p?: V } | null>(null);
  const data = useRef<{ stars: number[][]; marks: Mark[] }>({ stars: [], marks: [] });
  const redraw = useRef(() => {}), sel = useRef<Mark | null>(null);
  const pickRef = useRef<(m: Mark | null) => void>(() => {});
  const [marks, setMarks] = useState<Mark[]>([]);
  const [stars, setStars] = useState<number[][]>([]);
  const [view, setView] = useState<"3d" | "sky">("3d");
  const [group, setGroup] = useState<string>("all");
  const [picked, setPicked] = useState<Mark | null>(null);
  const [error, setError] = useState(false);
  const [items, setItems] = useState<CosmosItem[]>([]);
  const [chosen, setChosen] = useState<string | null>(null);
  const [panel, setPanel] = useState<boolean | null>(null);
  // iPhone Safari has no element full screen; don't show a button that does nothing.
  const canFull = useSyncExternalStore(never, () => Boolean(document.fullscreenEnabled), () => true);
  const [query, setQuery] = useState("");
  const found = query.trim() ? items.filter((x) => `${x.name} ${x.kind ?? ""}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 60) : [];
  const cosmos = group === "all" || [...COSMOS, ...GAIA].some(([id]) => id === group);
  const item = items.find((x) => x.name === chosen);
  // On narrow screens the list is below the model, and on wide ones the model starts low: bring it into view.
  const reveal = () => {
    const el = document.querySelector("[data-aj-box]");
    if (innerWidth < 640) setPanel(false);
    if (!el || document.fullscreenElement) return;
    const top = el.getBoundingClientRect().top + scrollY - (document.querySelector("header")?.getBoundingClientRect().height ?? 80);
    if (Math.abs(top - scrollY) > 8) scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const open = (id: string) => { setGroup(id); setPicked(null); setChosen(null); setItems([]); reveal(); };
  const [detail, setDetail] = useState<Detail | null>(null);
  const show = (d: Detail) => {
    if (nav.leaving) { nav.queued = d; return; }
    if (!history.state?.astroDetail) history.pushState({ ...history.state, astroDetail: true }, "");
    setDetail(d);
  };
  useEffect(() => {
    const pop = () => {
      nav.leaving = false;
      const next = nav.queued;
      nav.queued = null;
      if (next) history.pushState({ ...history.state, astroDetail: true }, "");
      setDetail(next); setChosen(null); setPicked(null);
    };
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);
  const pickName = (name: string) => {
    const x = items.find((i) => i.name === name);
    // Anything without a close-up of its own opens its scene full screen, flown in to the item.
    const spec = x ? viewFor(name, x.sub, x.kind, group) ?? (name === "All of existence" ? null : { type: "scene" as const, scene: group, name, focus: name }) : null;
    if (x && spec) show({ title: x.name, sub: x.sub, info: x.info, spec });
    else { setChosen(name === "All of existence" ? null : name); reveal(); }
  };
  const pickMark = (m: Mark | null) => {
    setPicked(m);
    const spec = m ? viewFor(m.name, m.western, undefined, m.group) : null;
    if (m && spec) show({ title: m.name, sub: m.western, info: m.group === "nakshatra" ? `Nakshatra. Presiding deity: ${DEITY[Number(m.id.slice(1)) - 1]}. About ${m.ly?.toLocaleString("en-IN")} light years away.` : m.ly != null ? `About ${m.ly.toLocaleString("en-IN")} light years away.` : "One of the nine grahas.", spec });
  };
  // Close at once, then drop the history entry that was added for the close-up (so the browser's Back also works).
  const back = () => { setDetail(null); setChosen(null); setPicked(null); if (history.state?.astroDetail && !nav.leaving) {
    nav.leaving = true; history.back();
    // If the browser never reports the Back, don't leave every later close-up waiting for it.
    setTimeout(() => { if (!nav.leaving) return; nav.leaving = false; const next = nav.queued; nav.queued = null; if (next) setDetail(next); }, 900);
  } };
  const backRef = useRef(back);
  useEffect(() => { backRef.current = back; });
  const showing = detail != null;
  useEffect(() => {
    if (!showing) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") backRef.current(); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    addEventListener("keydown", key, true);
    return () => { document.body.style.overflow = overflow; removeEventListener("keydown", key, true); };
  }, [showing]);
  useEffect(() => { pickRef.current = pickMark; });
  const needle = query.trim().toLowerCase();
  const foundMarks = needle && !cosmos ? marks.filter((m) => m.group === group && `${m.name} ${m.western}`.toLowerCase().includes(needle)) : [];
  const groupRef = useRef(group);
  useEffect(() => { groupRef.current = group; sel.current = picked; redraw.current(); }, [group, picked]);

  useEffect(() => {
    const c = canvas.current!, g = c.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, w = 0, h = 0, hits: { m: Mark; x: number; y: number }[] = [];
    function draw() {
      raf = 0;
      const k = cam.current, t = goal.current;
      if (t) {
        const s = still ? 1 : 0.09, dy = Math.atan2(Math.sin(t.yaw - k.yaw), Math.cos(t.yaw - k.yaw));
        k.yaw += dy * s; k.pitch += (t.pitch - k.pitch) * s;
        let left = Math.abs(dy) + Math.abs(t.pitch - k.pitch);
        if (t.p) { k.p = k.p.map((v, i) => v + (t.p![i] - v) * s * 0.6) as V; left += Math.hypot(...k.p.map((v, i) => t.p![i] - v)) * 0.05; }
        if (left < 0.0015) goal.current = null;
      }
      const cy = Math.cos(k.yaw), sy = Math.sin(k.yaw), cp = Math.cos(k.pitch), sp = Math.sin(k.pitch);
      const f = Math.max(w, h) / 2 / Math.tan(k.fov / 2);
      const project = (x: number, y: number, z: number) => {
        const d = x * cp * cy + y * cp * sy + z * sp;
        if (d <= 1e-6) return null;
        return [w / 2 + (x * sy - y * cy) / d * f, h / 2 - (-x * sp * cy - y * sp * sy + z * cp) / d * f] as const;
      };
      g.fillStyle = "#04050b"; g.fillRect(0, 0, w, h);
      for (const [x, y, z, mag, ci] of data.current.stars) {
        const rx = x - k.p[0], ry = y - k.p[1], rz = z - k.p[2], q = project(rx, ry, rz);
        if (!q || q[0] < -4 || q[1] < -4 || q[0] > w + 4 || q[1] > h + 4) continue;
        const m = mag + 5 * Math.log10(Math.max(Math.hypot(rx, ry, rz), 0.05) / Math.max(Math.hypot(x, y, z), 0.05));
        if (m > 8) continue;
        g.globalAlpha = Math.min(1, Math.max(0.15, (7.5 - m) / 5));
        g.fillStyle = tint(ci);
        g.beginPath(); g.arc(q[0], q[1], Math.min(6, Math.max(0.6, 2.9 - m * 0.4)), 0, 7); g.fill();
      }
      hits = [];
      const home = Math.hypot(...k.p) < 0.5;
      const rishis = data.current.marks.filter((m) => m.group === "rishi");
      if (groupRef.current === "rishi") {
        g.globalAlpha = 0.45; g.strokeStyle = "#e3b75e"; g.lineWidth = 1; g.beginPath();
        let open = false;
        for (const m of rishis) {
          const q = project(m.p[0] - k.p[0], m.p[1] - k.p[1], m.p[2] - k.p[2]);
          if (!q) { open = false; continue; }
          if (open) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
          open = true;
        }
        g.stroke();
      }
      g.font = "12px system-ui, sans-serif";
      for (const m of data.current.marks) {
        const on = sel.current?.id === m.id, planet = m.group === "graha";
        if ((m.group !== groupRef.current && !on) || (planet && !home)) continue;
        const q = planet ? project(...m.p) : project(m.p[0] - k.p[0], m.p[1] - k.p[1], m.p[2] - k.p[2]);
        if (!q) continue;
        hits.push({ m, x: q[0], y: q[1] });
        g.globalAlpha = 1;
        if (planet) { g.fillStyle = m.color!; g.shadowColor = m.color!; g.shadowBlur = 14; g.beginPath(); g.arc(q[0], q[1], 5, 0, 7); g.fill(); g.shadowBlur = 0; }
        g.strokeStyle = on ? "#ffd98a" : "rgba(227,183,94,.55)"; g.lineWidth = on ? 1.6 : 1;
        g.beginPath(); g.arc(q[0], q[1], on ? 16 : 10, 0, 7); g.stroke();
        g.fillStyle = on ? "#ffd98a" : "rgba(246,239,224,.82)";
        g.fillText(m.name, q[0] + (on ? 20 : 14), q[1] + 4);
      }
      g.globalAlpha = 1;
      if (goal.current) kick();
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    redraw.current = kick;
    const ro = new ResizeObserver(() => {
      const r = c.getBoundingClientRect(), dpr = Math.min(devicePixelRatio, 2);
      w = r.width; h = r.height; c.width = w * dpr; c.height = h * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); kick();
    });
    ro.observe(c);
    const move = (by: number) => {
      const k = cam.current; goal.current = null;
      k.p = [k.p[0] + Math.cos(k.pitch) * Math.cos(k.yaw) * by, k.p[1] + Math.cos(k.pitch) * Math.sin(k.yaw) * by, k.p[2] + Math.sin(k.pitch) * by];
      kick();
    };
    const fingers = new Map<number, { x: number; y: number }>();
    let travelled = 0;
    const down = (e: PointerEvent) => { c.setPointerCapture(e.pointerId); if (!fingers.size) travelled = 0; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); goal.current = null; };
    const drag = (e: PointerEvent) => {
      const o = fingers.get(e.pointerId); if (!o) return;
      const n = { x: e.clientX, y: e.clientY };
      travelled += Math.abs(n.x - o.x) + Math.abs(n.y - o.y);
      if (fingers.size === 2) {
        const other = [...fingers].find(([id]) => id !== e.pointerId)![1];
        move((Math.hypot(n.x - other.x, n.y - other.y) - Math.hypot(o.x - other.x, o.y - other.y)) * 0.15); travelled += 10;
      } else {
        const k = cam.current, s = k.fov / Math.max(w, h);
        k.yaw += (n.x - o.x) * s; k.pitch = Math.max(-1.55, Math.min(1.55, k.pitch + (n.y - o.y) * s)); kick();
      }
      fingers.set(e.pointerId, n);
    };
    const up = (e: PointerEvent) => {
      fingers.delete(e.pointerId);
      if (e.type !== "pointerup" || travelled > 6 || fingers.size) return;
      const r = c.getBoundingClientRect();
      const best = hits.map((t) => ({ m: t.m, d: Math.hypot(t.x - e.clientX + r.left, t.y - e.clientY + r.top) })).sort((a, b) => a.d - b.d)[0];
      if (best && best.d < 26) pickRef.current(best.m);
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); move(-Math.max(-120, Math.min(120, e.deltaY)) * 0.04); };
    const key = (e: KeyboardEvent) => {
      const k = cam.current, turn: Record<string, [number, number]> = { ArrowLeft: [0.06, 0], ArrowRight: [-0.06, 0], ArrowUp: [0, 0.06], ArrowDown: [0, -0.06] };
      if (turn[e.key]) { k.yaw += turn[e.key][0]; k.pitch = Math.max(-1.55, Math.min(1.55, k.pitch + turn[e.key][1])); goal.current = null; kick(); }
      else if (e.key === "+" || e.key === "=") move(3); else if (e.key === "-") move(-3); else return;
      e.preventDefault();
    };
    c.addEventListener("pointerdown", down); c.addEventListener("pointermove", drag); c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    c.addEventListener("wheel", wheel, { passive: false }); c.addEventListener("keydown", key);
    const ctl = new AbortController();
    fetch("/sky/stars.json", { signal: ctl.signal }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); }).then((d) => {
      data.current = { stars: d.stars, marks: [...grahas(new Date()), ...d.marks] };
      setMarks(data.current.marks); setStars(data.current.stars); kick();
    }).catch((e) => { if (e.name !== "AbortError") setError(true); });
    return () => {
      ctl.abort(); ro.disconnect(); cancelAnimationFrame(raf); raf = 0;
      c.removeEventListener("pointerdown", down); c.removeEventListener("pointermove", drag); c.removeEventListener("pointerup", up); c.removeEventListener("pointercancel", up);
      c.removeEventListener("wheel", wheel); c.removeEventListener("keydown", key);
    };
  }, []);

  const aim = (m: Mark, fly: boolean) => {
    setPicked(m);
    if (m.group === "graha") cam.current.p = [0, 0, 0];
    const from = m.group === "graha" ? [0, 0, 0] : cam.current.p;
    const d = m.p.map((v, i) => v - from[i]), len = Math.hypot(...d);
    if (len > 1e-6) goal.current = { yaw: Math.atan2(d[1], d[0]), pitch: Math.asin(d[2] / len), p: fly ? (m.p.map((v, i) => v - d[i] / len * Math.min(2, len)) as V) : undefined };
    redraw.current();
  };
  const home = () => { const k = cam.current; goal.current = { yaw: k.yaw, pitch: k.pitch, p: [0, 0, 0] }; redraw.current(); };
  const full = () => { if (document.fullscreenElement) document.exitFullscreen(); else box.current?.requestFullscreen?.(); };
  const btn = "rounded-full border border-[#e3b75e]/50 bg-black/50 px-3 py-1.5 text-xs text-ivory hover:border-[#e3b75e]";

  return (
    <div ref={box} data-aj-box className="relative overflow-hidden border-y border-[#e3b75e]/30 bg-[#04050b]">
      <div className="relative">
        <canvas ref={canvas} tabIndex={0} aria-label="3D star map. Drag or use the arrow keys to look around; scroll, pinch, or plus and minus to fly." className="block h-[72svh] min-h-[20rem] w-full cursor-grab touch-none active:cursor-grabbing sm:h-[82svh] lg:pointer-fine:h-[158svh] [div:fullscreen_&]:!h-[100svh]" />
        {cosmos && <Cosmos key={group} id={group} selected={chosen} paused={showing} onItems={setItems} onPick={pickName} />}
        {!cosmos && view === "3d" && marks.length > 0 && <Sky3D marks={marks} stars={stars} group={group} picked={picked} onPick={pickMark} />}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {cosmos ? chosen && <button type="button" className={btn} onClick={() => setChosen(null)}>Show all</button> : <><button type="button" className={btn} onClick={() => setView(view === "3d" ? "sky" : "3d")}>{view === "3d" ? "Sky view" : "3D view"}</button>
          {view === "3d" ? picked && <button type="button" className={btn} onClick={() => setPicked(null)}>Show all</button> : <button type="button" className={btn} onClick={home}>Back to Earth</button>}</>}
          {canFull && <button type="button" className={btn} onClick={full}>Full screen</button>}
        </div>
        <p className="pointer-events-none absolute bottom-2 left-3 text-[11px] text-ivory/50">{cosmos || view === "3d" ? "Drag to spin · scroll or pinch to zoom · sizes and distances are not to scale" : "Drag to look · scroll or pinch to fly"}</p>
        {error && <p role="alert" className="absolute inset-0 grid place-items-center text-sm text-ivory/80">The stars could not load. Please refresh the page.</p>}
      </div>
      <Zoom className="left-3 top-14" />
      {<button type="button" onClick={() => setPanel(true)} className={`absolute right-3 top-3 z-10 items-center gap-2 rounded-full border border-white/15 bg-[#1c1c1e]/80 px-4 py-2 text-sm font-medium text-[#f5f5f7] backdrop-blur-xl ${panel === null ? "flex sm:hidden" : panel ? "hidden" : "flex"}`}><span aria-hidden>☰</span>Explore</button>}
      <aside className={`aj-panel absolute right-2 top-2 z-10 max-h-[calc(72svh-1rem)] w-[min(80%,19rem)] flex-col overflow-y-auto overscroll-contain sm:right-3 sm:top-3 sm:max-h-[calc(82svh-1.5rem)] sm:w-60 md:w-72 lg:max-h-[calc(100svh-6.25rem)] lg:w-[21rem] ${panel === null ? "hidden sm:flex" : panel ? "flex" : "hidden"}`}>
        <div className="aj-head">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" aria-label="Search objects" className="aj-search" />
          <button type="button" onClick={() => setPanel(false)} aria-label="Hide the list" className="aj-hide">✕</button>
        </div>
        {query.trim() && <ul className="px-3 pb-3">
          {found.map((x) => <li key={x.name}>
            <button type="button" onClick={() => pickName(x.name)}>{x.name}<span className="block text-[11px]">{x.sub}</span></button>
          </li>)}
        </ul>}
        {foundMarks.length > 0 && <ul className="px-3 pb-3">
          {foundMarks.map((m) => <li key={m.id}>
            <button type="button" onClick={() => { aim(m, false); pickMark(m); reveal(); }}>{m.name}<span className="block text-[11px]">{m.western}</span></button>
          </li>)}
        </ul>}
        {query.trim() && !found.length && !foundMarks.length && <p className="px-4 pb-4 text-xs text-[#ebebf5]/60">{group === "all" ? "Nothing by that name on the map." : "Nothing by that name here. Try the Map of existence."}</p>}
        <div className={query.trim() ? "hidden" : "contents"}>
        <div className="p-3 pb-2">
          <button type="button" aria-pressed={group === "all"} onClick={() => open("all")} className={`${btn} w-full !py-2 !text-sm ${group === "all" ? "!border-[#e3b75e] !bg-[#e3b75e]/20" : ""}`}>Map of existence</button>
        </div>
        {group === "all" && <p className="px-3 pb-1 text-[11px] uppercase tracking-widest text-ivory/50">From Earth outward</p>}
        {group === "all" && item && <div className="mx-3 mb-2 rounded-xl border border-[#e3b75e]/40 bg-white/5 p-3 text-sm text-ivory">
          <p className="font-serif text-lg leading-tight">{item.name}</p>
          <p className="mt-0.5 text-xs text-ivory/70">{item.sub}</p>
          <p className="mt-2 text-xs">{item.info}</p>
        </div>}
        {group === "all" && <ul className="px-3 pb-3">
          {items.filter((x) => x.list !== false && !x.kind).map((x) => <li key={x.name}>
            <button type="button" onClick={() => pickName(x.name)} className={`w-full rounded-lg px-2 py-1.5 text-left text-sm text-ivory hover:bg-white/10 ${chosen === x.name ? "bg-white/10" : ""}`}>
              {x.name}<span className="block text-[11px] text-ivory/50">{x.sub}</span>
            </button>
          </li>)}
        </ul>}
        {group === "all" && [...new Set(items.flatMap((x) => (x.kind ? [x.kind] : [])))].map((kind) => <details key={kind} className="border-t border-[#e3b75e]/15">
          <summary className="cursor-pointer px-3 py-2 text-sm text-ivory">{kind} <span className="text-ivory/45">({items.filter((x) => x.kind === kind).length})</span></summary>
          <ul className="px-3 pb-2">{items.filter((x) => x.kind === kind).map((x) => <li key={x.name}>
            <button type="button" onClick={() => pickName(x.name)} className={`w-full rounded-lg px-2 py-1.5 text-left text-sm text-ivory hover:bg-white/10 ${chosen === x.name ? "bg-white/10" : ""}`}>
              {x.name}<span className="block text-[11px] text-ivory/50">{x.sub}</span>
            </button>
          </li>)}</ul>
        </details>)}
        <details data-single className="border-t border-[#e3b75e]/20" open={group !== "all" || undefined}>
        <summary className="cursor-pointer px-3 py-3 text-[11px] uppercase tracking-widest text-ivory/60">Look at one thing at a time</summary>
        <div className="flex flex-wrap gap-1.5 px-3 pb-3">
          {GROUPS.map(([id, label]) => <button key={id} type="button" aria-pressed={group === id} onClick={() => open(id)} className={`${btn} ${group === id ? "!border-[#e3b75e] !bg-[#e3b75e]/20" : ""}`}>{label}</button>)}
        </div>
        <p className="px-3 pb-1 text-[11px] uppercase tracking-widest text-ivory/50">Explore the universe</p>
        <div className="flex flex-wrap gap-1.5 px-3 pb-3">
          {COSMOS.map(([id, label]) => <button key={id} type="button" aria-pressed={group === id} onClick={() => open(id)} className={`${btn} ${group === id ? "!border-[#e3b75e] !bg-[#e3b75e]/20" : ""}`}>{label}</button>)}
        </div>
        <p className="px-3 pb-1 text-[11px] uppercase tracking-widest text-ivory/50">Gaia Sky datasets</p>
        <div className="flex flex-wrap gap-1.5 px-3 pb-3">
          {GAIA.map(([id, label]) => <button key={id} type="button" aria-pressed={group === id} onClick={() => open(id)} className={`${btn} ${group === id ? "!border-[#e3b75e] !bg-[#e3b75e]/20" : ""}`}>{label}</button>)}
        </div>
        {cosmos && group !== "all" && item && <div className="mx-3 mb-2 rounded-xl border border-[#e3b75e]/40 bg-white/5 p-3 text-sm text-ivory">
          <p className="font-serif text-lg leading-tight">{item.name}</p>
          <p className="mt-0.5 text-xs text-ivory/70">{item.sub}</p>
          <p className="mt-2 text-xs">{item.info}</p>
        </div>}
        {picked && <div className="mx-3 mb-2 rounded-xl border border-[#e3b75e]/40 bg-white/5 p-3 text-sm text-ivory">
          <p className="font-serif text-lg leading-tight">{picked.name}</p>
          <p className="mt-0.5 text-xs text-ivory/70">{picked.western}</p>
          {picked.group === "nakshatra" && <p className="mt-2 text-xs">Presiding deity: {DEITY[Number(picked.id.slice(1)) - 1]}</p>}
          {picked.ly != null && <p className="mt-1 text-xs">About {picked.ly.toLocaleString("en-IN")} light years away. Its light left it about {picked.ly.toLocaleString("en-IN")} years ago.</p>}
          {picked.group === "graha" && <p className="mt-2 text-xs">{picked.id === "rahu" || picked.id === "ketu" ? "A shadow graha: a point where the Moon's path crosses the Sun's. It has no body, so it is drawn as a shadow." : "Shown in its direction from Earth today, lit by the Sun as it is today."}</p>}
          {picked.group !== "graha" && <button type="button" className={`${btn} mt-3`} onClick={() => { setView("sky"); aim(picked, true); reveal(); }}>Fly there</button>}
        </div>}
        <ul className="px-3 pb-3">
          {cosmos && group !== "all" && items.map((x) => <li key={x.name}>
            <button type="button" onClick={() => pickName(x.name)} className={`w-full rounded-lg px-2 py-1.5 text-left text-sm text-ivory hover:bg-white/10 ${chosen === x.name ? "bg-white/10" : ""}`}>
              {x.name}<span className="block text-[11px] text-ivory/50">{x.sub}</span>
            </button>
          </li>)}
          {marks.filter((m) => m.group === group).map((m) => <li key={m.id}>
            <button type="button" onClick={() => { aim(m, false); pickMark(m); reveal(); }} className={`w-full rounded-lg px-2 py-1.5 text-left text-sm text-ivory hover:bg-white/10 ${picked?.id === m.id ? "bg-white/10" : ""}`}>
              {m.name}<span className="block text-[11px] text-ivory/50">{m.western}</span>
            </button>
          </li>)}
        </ul>
        </details>
        </div>
      </aside>
      {detail && createPortal(<div role="dialog" aria-modal="true" aria-label={detail.title} className="fixed inset-0 bg-black" style={{ zIndex: 2147483000 }}>
        <Cosmos key={detail.title} id={detail.spec.type === "scene" ? detail.spec.scene! : "detail"} spec={detail.spec} selected={detail.spec.focus ?? null} onItems={noop} onPick={noop} />
        <button type="button" autoFocus onClick={back} className="absolute left-4 top-4 z-10 rounded-full border border-[#e3b75e]/60 bg-black/60 px-4 py-2 text-sm text-ivory hover:border-[#e3b75e]">← Back to existence <span className="ml-1 hidden text-ivory/50 sm:inline">Esc</span></button>
        <Zoom className="left-4 top-[4.25rem]" />
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 max-h-[34svh] overflow-y-auto rounded-2xl border border-[#e3b75e]/30 bg-[#04050b]/75 p-4 text-ivory backdrop-blur-md sm:inset-x-auto sm:left-4 sm:bottom-4 sm:max-w-md">
          <p className="font-serif text-2xl leading-tight">{detail.title}</p>
          <p className="mt-1 text-xs text-ivory/70">{detail.sub}</p>
          <p className="mt-2 text-sm">{detail.info}</p>
        </div>
      </div>, document.fullscreenElement ?? document.body)}
    </div>
  );
}
