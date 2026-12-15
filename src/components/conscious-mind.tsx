"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ALL_THEORIES, CATEGORIES, IMPLICATIONS, LINKS } from "@/data/conscious-mind";
import { DETAIL, FAMILY_MORE } from "@/data/conscious-mind-detail";
import { NOTES } from "@/data/landscape-notes";
import { LAND, SOURCE, SUB_INFO, THINKER_EDGES, sourceUrl, type LNode } from "@/data/landscape";

type Kind = "idea" | "fam" | "sub" | "imp" | "root";
type Sel = { k: Kind; id: string };
type Edge = { a: string; b: string; kind: "own" | "hub" | "link" | "imp" | "thinker"; why?: string };

// One colour per family, on a dark canvas.
const COLOR: Record<string, string> = { materialism: "#e8c547", nonreductive: "#f08a3c", quantum: "#f4a0a0", information: "#d9364d", panpsychism: "#c45ad1", monism: "#7a43e0", dualism: "#2f7fe0", idealism: "#4cc3f0", "anomalous-states": "#8a93b0", phenomenology: "#4fd1a1", challenge: "#d3d8e4" };
const IMP_COLOR = "#e0455a";
// Ideas the field talks about most. This is my own judgement, not a citation count.
const STAR = new Set(["gwt", "iit", "hot", "illusionism", "functionalism", "predictive", "orch-or", "advaita", "constitutive-panpsychism", "property-dualism", "cartesian", "biological-naturalism"]);

const THEORY = Object.fromEntries(ALL_THEORIES.map((t) => [t.id, t]));
const CAT = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const IMP = Object.fromEntries(IMPLICATIONS.map((m) => [m.id, m]));
const NODE: Record<string, LNode> = Object.fromEntries(LAND.map((n) => [n.id, n]));
const POS = NODE;
const nameOf = (id: string) => THEORY[id]?.name ?? CAT[id]?.name ?? IMP[id]?.name ?? NODE[id]?.title ?? id;
const famOf = (id: string) => (CAT[id] ? id : NODE[id]?.fam ?? "");
const colorOf = (id: string) => (IMP[id] ? IMP_COLOR : COLOR[famOf(id)] ?? "#aaa");
const ideas = LAND.filter((n) => n.kind === "idea");
export const IDEA_COUNT = ideas.length;
const ENTRIES: Record<string, LNode[]> = {};
ideas.forEach((n) => { (ENTRIES[n.fam ?? ""] ??= []).push(n); });
const GROUPS = (fam: string): [string, LNode[]][] => {
  const m = new Map<string, LNode[]>();
  (ENTRIES[fam] ?? []).forEach((n) => { const g = n.sub ?? ""; m.set(g, [...(m.get(g) ?? []), n]); });
  return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([g, l]) => [g, l.sort((x, y) => nameOf(x.id).localeCompare(nameOf(y.id)))]);
};

const EDGES: Edge[] = [];
ideas.forEach((n) => EDGES.push({ a: n.id, b: n.sub ? "sub:" + n.sub : n.fam!, kind: "own" }));
LAND.filter((n) => n.kind === "sub").forEach((n) => EDGES.push({ a: n.id, b: n.fam!, kind: "hub" }));
LINKS.forEach(([a, b, why]) => { if (NODE[a] && NODE[b]) EDGES.push({ a, b, kind: "link", why }); });
IMPLICATIONS.forEach((m) => m.links.forEach((l) => { if (NODE[l]) EDGES.push({ a: m.id, b: l, kind: "imp" }); }));
THINKER_EDGES.forEach(([a, b, who]) => EDGES.push({ a, b, kind: "thinker", why: `Both are by ${who[0].toUpperCase()}${who.slice(1)}` }));
const NEIGH: Record<string, Set<string>> = {};
EDGES.forEach((e) => { (NEIGH[e.a] ??= new Set()).add(e.b); (NEIGH[e.b] ??= new Set()).add(e.a); });

const r1 = (n: number) => Math.round(n * 10) / 10;
const BOX = (() => { const xs = LAND.map((p) => p.x), ys = LAND.map((p) => p.y); return { x0: Math.min(...xs) - 120, x1: Math.max(...xs) + 260, y0: Math.min(...ys) - 80, y1: Math.max(...ys) + 100 }; })();
const poly = (x: number, y: number, r: number, n: number, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => `${r1(x + r * Math.cos(rot + (i * 2 * Math.PI) / n))},${r1(y + r * Math.sin(rot + (i * 2 * Math.PI) / n))}`).join(" ");
const edgePath = (a: string, b: string) => { const p = POS[a], q = POS[b], dx = q.x - p.x, dy = q.y - p.y, sgn = (a.length + b.length) % 2 ? 1 : -1; return `M${p.x},${p.y} Q${r1((p.x + q.x) / 2 - dy * 0.1 * sgn)},${r1((p.y + q.y) / 2 + dx * 0.1 * sgn)} ${q.x},${q.y}`; };
const DRAW = LAND.filter((n) => n.kind !== "imp" || true);

function Sections({ id, small }: { id: string; small?: boolean }) {
  const d = DETAIL[id]; if (!d) return null;
  const h = "mt-4 text-xs font-semibold uppercase tracking-widest text-[#ffd08a]", p = small ? "mt-1.5 text-sm leading-relaxed text-white/85" : "mt-2 leading-relaxed text-ivory/85";
  return (
    <div>
      <h4 className={h}>How it works</h4><p className={p}>{d.how}</p>
      <h4 className={h}>Why people find it convincing</h4><p className={p}>{d.for}</p>
      <h4 className={h}>Main objections</h4><p className={p}>{d.against}</p>
      <h4 className={h}>What it would mean</h4><p className={p}>{d.means}</p>
      <h4 className={h}>Where to read more</h4>
      <ul className={`${p} list-disc pl-5`}>{d.read.map((r) => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}

export function ConsciousMind() {
  const [sel, setSel] = useState<Sel>({ k: "root", id: "root" });
  const [hover, setHover] = useState("");
  const [q, setQ] = useState("");
  const [star, setStar] = useState(false);
  const [off, setOff] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState(false);
  const [full, setFull] = useState(false);
  const [size, setSize] = useState({ w: 900, h: 600 });
  const [v, setV] = useState({ k: 0.4, x: 0, y: 0 });
  const [drag, setDrag] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const query = q.trim().toLowerCase();

  const fit = useCallback((w = size.w, h = size.h) => {
    const left = w > 900 ? 290 : 0, aw = w - left, bw = BOX.x1 - BOX.x0, bh = BOX.y1 - BOX.y0, k = Math.min(aw / bw, h / bh);
    setV({ k, x: left + aw / 2 - ((BOX.x0 + BOX.x1) / 2) * k, y: h / 2 - ((BOX.y0 + BOX.y1) / 2) * k });
  }, [size.w, size.h]);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => { const w = el.clientWidth, h = el.clientHeight; setSize({ w, h }); fit(w, h); });
    ro.observe(el); return () => ro.disconnect();
  }, [fit]);
  useEffect(() => { const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f); return () => document.removeEventListener("fullscreenchange", f); }, []);

  const zoomAt = useCallback((factor: number, px: number, py: number) => setV((c) => { const k = Math.min(6, Math.max(0.12, c.k * factor)); const r = k / c.k; return { k, x: px - (px - c.x) * r, y: py - (py - c.y) * r }; }), []);
  useEffect(() => {
    const el = svg.current; if (!el) return;
    const wheel = (e: WheelEvent) => { e.preventDefault(); const b = el.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - b.left, e.clientY - b.top); };
    el.addEventListener("wheel", wheel, { passive: false }); return () => el.removeEventListener("wheel", wheel);
  }, [zoomAt]);

  // Drag to pan, pinch to zoom.
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const last = useRef({ d: 0, moved: 0 });
  const onDown = (e: React.PointerEvent) => { ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); last.current = { d: 0, moved: 0 }; };
  const onMove = (e: React.PointerEvent) => {
    const p = ptrs.current.get(e.pointerId); if (!p) return;
    const nx = e.clientX, ny = e.clientY;
    if (ptrs.current.size === 2) {
      ptrs.current.set(e.pointerId, { x: nx, y: ny }); const [a, b] = [...ptrs.current.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (last.current.d) { const r = svg.current!.getBoundingClientRect(); zoomAt(d / last.current.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); } last.current.d = d; last.current.moved = 99; return;
    }
    const dx = nx - p.x, dy = ny - p.y; last.current.moved += Math.abs(dx) + Math.abs(dy);
    if (last.current.moved > 6) { if (!drag) setDrag(true); setV((c) => ({ ...c, x: c.x + dx, y: c.y + dy })); }
    ptrs.current.set(e.pointerId, { x: nx, y: ny });
  };
  const onUp = (e: React.PointerEvent) => { ptrs.current.delete(e.pointerId); if (!ptrs.current.size) setTimeout(() => setDrag(false), 0); };

  // Which nodes are lit for the current search, filter, hover or selection.
  const lit = useMemo(() => {
    const focus = hover || (sel.k !== "root" ? sel.id : "");
    const s = new Set<string>(); let any = false;
    const okFam = (id: string) => !off.has(famOf(id)) && (!star || STAR.has(id) || !NODE[id] || NODE[id].kind !== "idea");
    if (query) { any = true; LAND.forEach((n) => { const t = THEORY[n.id]; const hay = `${nameOf(n.id)} ${t ? t.by + " " + t.text : ""} ${NOTES[n.id] ?? ""} ${n.sub ?? ""}`.toLowerCase(); if (hay.includes(query)) { s.add(n.id); } }); }
    else if (focus) {
      any = true; s.add(focus); NEIGH[focus]?.forEach((n) => s.add(n));
      const f = NODE[focus]; if (f?.kind === "fam") LAND.forEach((n) => { if (n.fam === focus) s.add(n.id); });
      if (f?.kind === "sub") LAND.forEach((n) => { if (n.sub === f.title) s.add(n.id); });
    }
    if (off.size || star) { any = true; if (!query && !focus) LAND.forEach((n) => { if (okFam(n.id)) s.add(n.id); }); else [...s].forEach((id) => { if (!okFam(id)) s.delete(id); }); }
    return any ? s : null;
  }, [hover, sel, query, off, star]);

  const pick = useCallback((k: Kind, id: string) => {
    setSel({ k, id });
    if (k !== "root" && POS[id]) setV((c) => { const k2 = Math.max(c.k, 0.9); return { k: k2, x: size.w * (size.w > 700 ? 0.42 : 0.5) - POS[id].x * k2, y: size.h * (size.w > 700 ? 0.5 : 0.35) - POS[id].y * k2 }; });
  }, [size.w, size.h]);
  const toggleFull = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void box.current?.parentElement?.requestFullscreen?.(); };
  const reset = () => { setSel({ k: "root", id: "root" }); setQ(""); setStar(false); setOff(new Set()); setHover(""); fit(); };

  // Label size grows as you zoom out so names stay readable; small labels appear when zoomed in.
  const kBucket = Math.round(v.k * 5) / 5;
  const fs = Math.min(34, Math.max(9, 10.5 / Math.max(kBucket, 0.2)));
  const showSmall = kBucket >= 0.8;
  const activeId = sel.id;

  const edgesEl = useMemo(() => EDGES.map((e) => {
    const h = !!lit && lit.has(e.a) && lit.has(e.b) && (!!hover || sel.k !== "root" || !!query);
    const hubby = e.kind === "own" || e.kind === "hub";
    const col = h ? (hubby ? colorOf(e.b.startsWith("sub:") ? NODE[e.b].fam! : e.b) : "#ffffff") : hubby ? colorOf(e.b.startsWith("sub:") ? NODE[e.b].fam! : e.b) : "#9aa4bb";
    const op = h ? 0.9 : lit ? 0.03 : e.kind === "own" ? 0.16 : e.kind === "hub" ? 0.3 : e.kind === "thinker" ? 0.22 : 0.3;
    return <path key={e.a + "|" + e.b} d={edgePath(e.a, e.b)} fill="none" stroke={col} strokeOpacity={op} strokeWidth={h ? 2 : e.kind === "hub" ? 1.6 : 1} strokeDasharray={e.kind === "imp" ? "4 5" : e.kind === "thinker" ? "2 4" : undefined} vectorEffect="non-scaling-stroke" />;
  }), [lit, hover, sel.k, query]);

  // Decide which labels to draw so they do not sit on top of each other. Families, groups, implications and the
  // best-known ideas win; the rest appear as you zoom in and there is room.
  const shown = useMemo(() => {
    const rank = (n: LNode) => (n.kind === "fam" ? 0 : n.kind === "sub" ? 1 : n.kind === "imp" ? 2 : lit?.has(n.id) && (query || hover || sel.k !== "root") ? 3 : STAR.has(n.id) ? 4 : n.cur || THEORY[n.id] ? 5 : 6);
    const cand = DRAW.filter((n) => rank(n) <= 5 || showSmall || !!lit?.has(n.id)).sort((a, b) => rank(a) - rank(b));
    const boxes: [number, number, number, number][] = [], out = new Set<string>();
    for (const n of cand) {
      const size = n.kind === "fam" ? fs * 1.55 : n.kind === "sub" ? fs * 1.15 : fs;
      const r = n.kind === "fam" ? 30 : n.kind === "sub" ? 15 : n.kind === "imp" ? 19 : 10;
      const w = nameOf(n.id).length * size * 0.52, x0 = n.x + r + 5, y0 = n.y - size * 0.7, y1 = n.y + size * 0.4;
      if (rank(n) > 2 && boxes.some(([a, b, c, d]) => x0 < c && x0 + w > a && y0 < d && y1 > b)) continue;
      boxes.push([x0, y0, x0 + w, y1]); out.add(n.id);
    }
    return out;
  }, [fs, showSmall, lit, query, hover, sel.k]);

  const nodesEl = useMemo(() => DRAW.map((n) => {
    const id = n.id, isFam = n.kind === "fam", isSub = n.kind === "sub", isImp = n.kind === "imp", cur = !!n.cur || !!THEORY[id];
    const c = colorOf(id), active = activeId === id, big = STAR.has(id);
    const r = isFam ? 30 : isSub ? 15 : isImp ? 19 : big ? 15 : cur ? 10 : 7;
    const kind: Kind = isFam ? "fam" : isSub ? "sub" : isImp ? "imp" : "idea";
    const shape = isFam ? <polygon points={poly(n.x, n.y, r, 6, 0)} fill="#0b0f17" stroke={c} strokeWidth={4} />
      : isSub ? <polygon points={poly(n.x, n.y, r, 6, 0)} fill="#0b0f17" stroke={c} strokeWidth={2.5} />
      : isImp ? <polygon points={poly(n.x, n.y, r, 5)} fill={c} stroke="#ffd0d6" strokeWidth={active ? 3 : 1.2} />
      : big ? <polygon points={poly(n.x, n.y, r, 6, 0)} fill={c} stroke={active ? "#fff" : "rgba(255,255,255,.5)"} strokeWidth={active ? 3 : 1} />
      : <circle cx={n.x} cy={n.y} r={active ? r + 3 : r} fill={c} stroke={active ? "#fff" : "rgba(0,0,0,.4)"} strokeWidth={active ? 2.5 : 0.8} />;
    const important = isFam || isSub || isImp || big || cur;
    const show = shown.has(id);
    return (
      <g key={id} role="button" tabIndex={important ? 0 : -1} aria-label={`${nameOf(id)}${isFam ? " family" : isSub ? " group" : isImp ? ", implication" : ""}`} aria-pressed={active} data-id={id} className="cursor-pointer outline-none [&:focus-visible_polygon]:stroke-white [&:focus-visible_circle]:stroke-white" style={{ opacity: !lit || lit.has(id) ? 1 : 0.12 }}>
        <circle cx={n.x} cy={n.y} r={Math.max(r, 12)} fill="transparent" />
        {shape}
        {show && <text x={n.x + r + 5} y={n.y + 4} fontSize={isFam ? fs * 1.55 : isSub ? fs * 1.15 : fs} fontWeight={isFam || isSub || isImp ? 700 : 400} fill={isFam || isSub ? c : isImp ? "#ffb3bd" : active ? "#fff" : "#cdd5e6"} stroke="#0b0f17" strokeWidth={3} paintOrder="stroke" style={{ pointerEvents: "none" }}>{nameOf(id)}</text>}
      </g>
    );
  }), [lit, activeId, fs, showSmall, shown]);

  const node = sel.id !== "root" ? NODE[sel.id] : undefined;
  const cat = sel.k === "fam" ? CAT[sel.id] : undefined;
  const sub = sel.k === "sub" ? node : undefined;
  const idea = sel.k === "idea" ? node : undefined;
  const imp = sel.k === "imp" ? IMP[sel.id] : undefined;
  const th = idea ? THEORY[idea.id] : undefined;
  const related = idea ? EDGES.filter((e) => (e.kind === "link" || e.kind === "thinker") && (e.a === idea.id || e.b === idea.id)).map((e) => ({ id: e.a === idea.id ? e.b : e.a, why: e.why ?? "" })) : [];
  const impsFor = idea ? IMPLICATIONS.filter((m) => m.links.includes(idea.id)) : [];
  const group = idea ? (ENTRIES[idea.fam ?? ""] ?? []).filter((n) => n.sub === idea.sub && n.id !== idea.id) : [];
  const famName = (id: string) => CAT[id]?.name ?? id;

  return (
    <div>
      <div id="graph" className={full ? "bg-[#0b0f17]" : ""}>
        <div ref={box} className={`relative overflow-hidden rounded-3xl border border-white/15 bg-[#0b0f17] ${full ? "h-screen rounded-none" : "h-[80vh] min-h-[560px] max-h-[860px]"}`}>
          <svg ref={svg} viewBox={`0 0 ${size.w} ${size.h}`} role="group" aria-label="Map of ideas about consciousness. Choose a family, a group, an idea or an implication." className={`absolute inset-0 h-full w-full select-none ${drag ? "cursor-grabbing" : "cursor-grab"}`} style={{ touchAction: "none" }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
            onClick={(e) => { if (last.current.moved > 6) return; const g = (e.target as Element).closest("g[data-id]"); const id = g?.getAttribute("data-id"); if (id) { const n = NODE[id]; pick(n.kind as Kind, id); } }}
            onPointerOver={(e) => { const id = (e.target as Element).closest("g[data-id]")?.getAttribute("data-id"); if (id && !drag) setHover(id); }}
            onPointerOut={(e) => { if (!(e.relatedTarget as Element | null)?.closest?.("g[data-id]")) setHover(""); }}
            onKeyDown={(e) => { if (e.key !== "Enter" && e.key !== " ") return; const id = (e.target as Element).getAttribute?.("data-id"); if (id) { e.preventDefault(); pick(NODE[id].kind as Kind, id); } }}>
            <g transform={`translate(${r1(v.x)} ${r1(v.y)}) scale(${v.k})`} style={{ transition: drag ? "none" : "transform 450ms cubic-bezier(.2,.7,.2,1)" }}>
              <g>{edgesEl}</g>
              <g>{nodesEl}</g>
            </g>
          </svg>

          {/* left: search, filters, legend */}
          <div className="absolute left-3 top-3 z-10 max-h-[calc(100%-1.5rem)] w-[min(17rem,calc(100%-4.5rem))] space-y-2 overflow-y-auto text-[#dbe2f0]">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search ideas, thinkers…" aria-label="Search the map" className="w-full !rounded-lg !border-white/20 !bg-black/55 px-3 py-2 text-sm" />
            <button type="button" aria-expanded={filters} onClick={() => setFilters(!filters)} className="rounded-lg border border-white/20 bg-black/55 px-3 py-1.5 text-sm lg:hidden">{filters ? "Hide filters" : "Filters and key"}</button>
            <div className={`${filters ? "block" : "hidden"} space-y-2 lg:block`}>
              <button type="button" aria-pressed={star} onClick={() => setStar(!star)} className="block rounded-lg border border-white/25 bg-black/55 px-3 py-1.5 text-sm aria-pressed:border-[#ffd08a] aria-pressed:text-[#ffd08a]">Best-known ideas only</button>
              <div className="rounded-lg border border-white/15 bg-black/55 p-3">
                <p className="mb-2 text-xs uppercase tracking-widest text-white/60">Families</p>
                <ul className="space-y-1">
                  {CATEGORIES.map((c) => { const hidden = off.has(c.id); return (
                    <li key={c.id}><button type="button" aria-pressed={!hidden} onClick={() => { const n = new Set(off); if (hidden) n.delete(c.id); else n.add(c.id); setOff(n); }} onMouseEnter={() => setHover(c.id)} onMouseLeave={() => setHover("")} className="flex w-full items-center gap-2 text-left text-sm" style={{ opacity: hidden ? 0.4 : 1 }}><span className="size-3 shrink-0 rounded-full" style={{ background: COLOR[c.id] }} /><span className="flex-1">{c.name}</span><span className="text-xs text-white/50">{ENTRIES[c.id]?.length ?? 0}</span></button></li>
                  ); })}
                  <li className="flex items-center gap-2 pt-1 text-sm"><svg width="14" height="14" viewBox="-8 -8 16 16" aria-hidden><polygon points={poly(0, 0, 7, 5)} fill={IMP_COLOR} /></svg>What it means for life</li>
                </ul>
                <p className="mt-3 text-[11px] leading-snug text-white/55">{IDEA_COUNT} ideas. Big hexagons are families, outlined hexagons are groups, and filled hexagons are the best-known ideas (my own judgement, not a count of papers). Bigger dots have a full write-up here. Faint dotted lines join ideas by the same thinker.</p>
              </div>
            </div>
          </div>

          {/* right: zoom */}
          <div className="absolute right-3 top-3 z-10 flex flex-col gap-1">
            {[{ l: "Zoom in", t: "+", f: () => zoomAt(1.35, size.w / 2, size.h / 2) }, { l: "Zoom out", t: "−", f: () => zoomAt(1 / 1.35, size.w / 2, size.h / 2) }, { l: "Fit the whole map", t: "⤢", f: () => { setSel({ k: "root", id: "root" }); fit(); } }].map((b) => <button key={b.l} type="button" aria-label={b.l} onClick={b.f} className="size-10 rounded-lg border border-white/20 bg-black/60 text-lg text-white hover:bg-white/15">{b.t}</button>)}
          </div>
          <button type="button" onClick={toggleFull} className="absolute bottom-3 right-3 z-10 rounded-lg border border-white/20 bg-black/60 px-4 py-2 text-sm text-white hover:bg-white/15">{full ? "✕ Exit full screen" : "⛶ Full screen"}</button>
          {(sel.k !== "root" || q || star || off.size > 0) && <button type="button" onClick={reset} className="absolute bottom-3 left-3 z-10 rounded-lg border border-white/20 bg-black/60 px-4 py-2 text-sm text-white hover:bg-white/15">Show the whole map</button>}
          {sel.k === "root" && !q && <p className="pointer-events-none absolute bottom-14 left-1/2 z-10 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1.5 text-center text-xs text-white/75">Drag to move · scroll or pinch to zoom · tap any dot to read about it</p>}
          {hover && sel.k === "root" && <p className="pointer-events-none absolute left-1/2 top-3 z-10 max-w-[60%] -translate-x-1/2 truncate rounded-full border border-white/20 bg-black/75 px-4 py-1.5 text-sm text-white">{nameOf(hover)}</p>}

          {/* detail card */}
          {sel.k !== "root" && node && (
            <aside aria-live="polite" className="absolute inset-x-3 bottom-14 z-20 max-h-[58%] overflow-y-auto rounded-2xl border border-white/20 bg-[#0e1420]/95 p-4 text-[#e8edf7] shadow-2xl backdrop-blur md:inset-x-auto md:bottom-auto md:right-16 md:top-3 md:max-h-[calc(100%-1.5rem)] md:w-[30rem] md:p-6">
              <button type="button" aria-label="Close" onClick={() => setSel({ k: "root", id: "root" })} className="absolute right-3 top-3 size-8 rounded-full border border-white/20 text-white/80 hover:bg-white/10">✕</button>
              {cat && <>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: COLOR[cat.id] }}>Family of explanation · {ENTRIES[cat.id]?.length ?? 0} ideas</p>
                <h2 className="mt-1 pr-8 text-2xl">{cat.name}</h2>
                <p className="font-serif italic text-white/70">{cat.tag}</p>
                <p className="mt-3 text-sm leading-relaxed text-white/90">{cat.claim}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Why people hold it</h3><p className="mt-1.5 text-sm leading-relaxed text-white/85">{cat.why}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">The hardest question for it</h3><p className="mt-1.5 text-sm leading-relaxed text-white/85">{cat.problem}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">How it developed</h3><p className="mt-1.5 text-sm leading-relaxed text-white/85">{FAMILY_MORE[cat.id].history}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">How it could be tested</h3><p className="mt-1.5 text-sm leading-relaxed text-white/85">{FAMILY_MORE[cat.id].test}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">In Indian thought</h3><p className="mt-1.5 text-sm leading-relaxed text-white/85">{cat.indian}</p>
                {GROUPS(cat.id).some(([g]) => g) && <><h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Groups inside it</h3><ul className="mt-2 flex flex-wrap gap-1.5">{GROUPS(cat.id).filter(([g]) => g).map(([g, l]) => <li key={g}><button type="button" onClick={() => pick("sub", "sub:" + g)} className="rounded-full border px-2.5 py-0.5 text-xs hover:bg-white/10" style={{ borderColor: COLOR[cat.id] }}>{g} · {l.length}</button></li>)}</ul></>}
                {cat.theories.length > 0 && <><h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Ideas written up in detail</h3><ul className="mt-2 flex flex-wrap gap-1.5">{cat.theories.map((t) => <li key={t.id}><button type="button" onClick={() => pick("idea", t.id)} className="rounded-full border px-2.5 py-0.5 text-xs hover:bg-white/10" style={{ borderColor: COLOR[cat.id] }}>{t.name}</button></li>)}</ul></>}
                <p className="mt-4 text-sm"><a href={`#${cat.id}`} className="underline underline-offset-4">Read the full explanation and all entries below ↓</a></p>
              </>}
              {sub && <>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: COLOR[sub.fam!] }}>{famName(sub.fam!)} · group</p>
                <h2 className="mt-1 pr-8 text-2xl">{sub.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/90">{SUB_INFO[sub.title ?? ""] ?? ""}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">{ideas.filter((n) => n.sub === sub.title).length} ideas in this group</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">{ideas.filter((n) => n.sub === sub.title).map((n) => <li key={n.id}><button type="button" onClick={() => pick("idea", n.id)} className="rounded-full border border-white/25 px-2.5 py-0.5 text-xs hover:bg-white/10">{nameOf(n.id)}</button></li>)}</ul>
                <p className="mt-4 text-sm"><button type="button" onClick={() => pick("fam", sub.fam!)} className="underline underline-offset-4">Back to {famName(sub.fam!)}</button></p>
              </>}
              {idea && <>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: colorOf(idea.id) }}>{famName(idea.fam!)}{idea.sub ? ` · ${idea.sub}` : ""}</p>
                <h2 className="mt-1 pr-8 text-2xl">{nameOf(idea.id)}</h2>
                {th ? <>
                  <p className="text-xs text-white/65">{th.by}</p>
                  <p className="mt-3 text-sm leading-relaxed text-white/90">{th.text}</p>
                  <Sections id={th.id} small />
                </> : <>
                  {idea.sub && <p className="mt-3 text-sm leading-relaxed text-white/85"><span className="text-[#ffd08a]">About its group.</span> {SUB_INFO[idea.sub]}</p>}
                  {!idea.sub && CAT[idea.fam ?? ""] && <p className="mt-3 text-sm leading-relaxed text-white/85"><span className="text-[#ffd08a]">About its family.</span> {CAT[idea.fam!].tag}. {CAT[idea.fam!].claim}</p>}
                  {NOTES[idea.id] ? <>
                    <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">In brief</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/90">{NOTES[idea.id]}</p>
                    <p className="mt-3 text-xs leading-relaxed text-white/60">A short summary written for this site. It says what the author argues, not whether it is true. The full entry, with the author&apos;s own account, is on Closer To Truth. The best-known ideas in each family have a longer write-up here.</p>
                  </> : <p className="mt-3 rounded-lg border border-white/15 bg-white/5 p-3 text-sm leading-relaxed text-white/80">This idea does not have its own written explanation on this site yet. The full entry is on Closer To Truth.</p>}
                </>}
                {idea.slug && <p className="mt-4"><a href={sourceUrl(idea.slug)} target="_blank" rel="noreferrer noopener" className="inline-block rounded-lg border border-[#ffd08a]/60 px-3 py-1.5 text-sm text-[#ffd08a] hover:bg-white/10">Read the full entry on Closer To Truth ↗</a></p>}
                {related.length > 0 && <><h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Connected to</h3><ul className="mt-2 space-y-1.5 text-sm">{related.map((r) => <li key={r.id}><button type="button" onClick={() => pick("idea", r.id)} className="text-left underline underline-offset-4">{nameOf(r.id)}</button>{r.why && <span className="text-white/65"> — {r.why}</span>}</li>)}</ul></>}
                {impsFor.length > 0 && <><h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Bears on</h3><ul className="mt-2 flex flex-wrap gap-1.5">{impsFor.map((m) => <li key={m.id}><button type="button" onClick={() => pick("imp", m.id)} className="rounded-full border border-[#e0455a] px-2.5 py-0.5 text-xs hover:bg-white/10">{m.name}</button></li>)}</ul></>}
                {group.length > 0 && <><h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Others in the same {idea.sub ? "group" : "family"}</h3><ul className="mt-2 flex flex-wrap gap-1.5">{group.slice(0, 16).map((n) => <li key={n.id}><button type="button" onClick={() => pick("idea", n.id)} className="rounded-full border border-white/25 px-2.5 py-0.5 text-xs hover:bg-white/10">{nameOf(n.id)}</button></li>)}{group.length > 16 && <li className="px-1 text-xs text-white/60">and {group.length - 16} more</li>}</ul></>}
                <p className="mt-4 text-sm"><button type="button" onClick={() => pick(idea.sub ? "sub" : "fam", idea.sub ? "sub:" + idea.sub : idea.fam!)} className="underline underline-offset-4">Back to {idea.sub ?? famName(idea.fam!)}</button></p>
              </>}
              {imp && <>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#ff8a9a]">What it means for life</p>
                <h2 className="mt-1 pr-8 text-2xl">{imp.name}</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/90">{imp.text}</p>
                <h3 className="mt-4 text-xs uppercase tracking-widest text-[#ffd08a]">Ideas that bear on it</h3>
                <ul className="mt-2 flex flex-wrap gap-1.5">{imp.links.map((l) => <li key={l}><button type="button" onClick={() => pick("idea", l)} className="rounded-full border px-2.5 py-0.5 text-xs hover:bg-white/10" style={{ borderColor: colorOf(l) }}>{nameOf(l)}</button></li>)}</ul>
              </>}
            </aside>
          )}
        </div>
      </div>
      <p className="mt-3 text-xs text-ivory/60">Names, families and groups follow the public listing of the Landscape of Consciousness at <a className="underline" href={SOURCE} target="_blank" rel="noreferrer noopener">Closer To Truth</a>. Each dot links to its entry there. Explanations written here are original summaries.</p>

      <section aria-labelledby="fam" className="mt-16">
        <h2 id="fam" className="text-3xl sm:text-4xl">Each family in detail</h2>
        <div className="mt-6 space-y-8">
          {CATEGORIES.map((c, i) => (
            <article key={c.id} id={c.id} className="scroll-mt-32 rounded-3xl border bg-black/40 p-5 sm:p-8" style={{ borderColor: COLOR[c.id] + "88" }}>
              <p className="eyebrow" style={{ color: COLOR[c.id] }}>Family {i + 1} of {CATEGORIES.length}</p>
              <h3 className="mt-1 text-3xl sm:text-4xl">{c.name}</h3>
              <p className="mt-1 font-serif italic text-ivory/80">{c.tag}</p>
              <p className="mt-4 max-w-3xl text-lg text-ivory/90">{c.claim}</p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-white/5 p-4"><h4 className="text-sm uppercase tracking-widest text-gold">Why people hold it</h4><p className="mt-2 text-ivory/85">{c.why}</p></div>
                <div className="rounded-2xl bg-white/5 p-4"><h4 className="text-sm uppercase tracking-widest text-gold">The hardest question for it</h4><p className="mt-2 text-ivory/85">{c.problem}</p></div>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-white/5 p-4"><h4 className="text-sm uppercase tracking-widest text-gold">How it developed</h4><p className="mt-2 text-ivory/85">{FAMILY_MORE[c.id].history}</p></div>
                <div className="rounded-2xl bg-white/5 p-4"><h4 className="text-sm uppercase tracking-widest text-gold">How it could be tested</h4><p className="mt-2 text-ivory/85">{FAMILY_MORE[c.id].test}</p></div>
              </div>
              <div className="mt-4 rounded-2xl border border-[#c79a46]/40 p-4"><h4 className="text-sm uppercase tracking-widest text-gold">In Indian thought</h4><p className="mt-2 text-ivory/85">{c.indian}</p>{c.read && <p className="mt-2"><Link className="underline underline-offset-4" href={`/library/treasure/${c.read.id}`}>{c.read.label} →</Link></p>}</div>
              <details className="mt-6 rounded-2xl border border-white/12 p-4">
                <summary className="cursor-pointer text-[#ffd08a]">All {ENTRIES[c.id]?.length ?? 0} entries in this family on the map</summary>
                {GROUPS(c.id).map(([g, list]) => (
                  <div key={g} className="mt-4">
                    {g && <h5 className="text-sm font-semibold text-ivory">{g} <span className="font-normal text-ivory/60">· {list.length}</span></h5>}
                    {g && SUB_INFO[g] && <p className="text-xs text-ivory/65">{SUB_INFO[g]}</p>}
                    <ul className="mt-2 flex flex-wrap gap-1.5">{list.map((n) => <li key={n.id}><button type="button" className="rounded-full border border-white/20 px-2.5 py-0.5 text-xs hover:bg-white/10" onClick={() => { pick("idea", n.id); document.getElementById("map")?.scrollIntoView({ block: "start" }); }}>{nameOf(n.id)}</button></li>)}</ul>
                  </div>
                ))}
              </details>
              <h4 className="mt-6 text-sm uppercase tracking-widest text-gold">{c.theories.length ? "The ideas written up in detail" : "Ideas in this family"}</h4>
              {!c.theories.length && <p className="mt-2 text-sm text-ivory/75">No ideas in this family have a full write-up here yet. Each one is on the map above and links to its entry on Closer To Truth.</p>}
              <ul className="mt-3 grid items-start gap-3 md:grid-cols-2">
                {c.theories.map((t) => (
                  <li key={t.id} className="rounded-2xl border border-white/12 p-4">
                    <p className="font-semibold">{t.name}</p><p className="text-xs text-ivory/65">{t.by}</p>
                    <p className="mt-2 text-sm text-ivory/85">{t.text}</p>
                    <details className="mt-2 text-sm"><summary className="cursor-pointer text-[#ffd08a] underline-offset-4 hover:underline">Read in detail</summary><Sections id={t.id} small /></details>
                    <button type="button" className="mt-2 text-xs underline underline-offset-4" onClick={() => { pick("idea", t.id); document.getElementById("map")?.scrollIntoView({ block: "start" }); }}>Show on the map</button>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="imp" className="mt-16">
        <h2 id="imp" className="text-3xl sm:text-4xl">What it means for life</h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {IMPLICATIONS.map((m) => (
            <li key={m.id} className="rounded-3xl border border-[#ffd08a]/40 bg-black/40 p-5 sm:p-6">
              <h3 className="text-2xl">{m.name}</h3><p className="mt-3 text-ivory/85">{m.text}</p>
              <button type="button" className="mt-3 text-sm underline underline-offset-4" onClick={() => { pick("imp", m.id); document.getElementById("map")?.scrollIntoView({ block: "start" }); }}>Show on the map</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
