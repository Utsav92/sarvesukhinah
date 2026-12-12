"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, ERAS, EVENTS, EVIDENCE, type AgeEvent } from "@/data/ages-all";
import type { Evidence, Track } from "@/data/ages";
import { byId, IMAGES } from "@/data/library";
import { TEXTS } from "@/data/library-texts";
import { ERA_ESSAYS, SUB_ESSAYS } from "@/data/ages-essays";
import IMAGES_BY_EVENT from "@/data/ages-images.json";

type Pic = { thumb: string; page: string; licence: string; author: string; article: string };
const PICS = IMAGES_BY_EVENT as Record<string, Pic>;
const firstPic = (list: AgeEvent[]) => list.map((x) => PICS[x.id]).find(Boolean);
function Fig({ pic, className = "", alt }: { pic: Pic; className?: string; alt: string }) {
  return (
    <figure className={className}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pic.thumb} alt={alt} loading="lazy" referrerPolicy="no-referrer" className="aspect-[4/3] w-full rounded-lg object-cover" />
      <figcaption className="mt-1 text-[11px] leading-snug text-[#efe7d6]/55">Related picture from the Wikipedia article “{pic.article}”, on Wikimedia Commons ({pic.licence}, {pic.author}). <a className="underline" href={pic.page} target="_blank" rel="noopener noreferrer">File page</a>. Not a documented portrait of the event.</figcaption>
    </figure>
  );
}

const GOLD = "#c79a46";
// A record sits on the ring of its first category.
const KINDS: { label: string; short: string; colour: string; cats: number[] }[] = [
  { label: "Itihasa, Purana and deities", short: "Epics and deities", colour: "#f0a24b", cats: [1, 8] },
  { label: "Texts, philosophy and practice", short: "Texts and thought", colour: "#6fb7e9", cats: [2, 3, 10, 12] },
  { label: "Saints, schools and institutions", short: "Saints and schools", colour: "#d98ad6", cats: [4, 5, 17, 16] },
  { label: "Temples, arts, science and festivals", short: "Temples and arts", colour: "#7fd1a0", cats: [6, 7, 9, 11, 15] },
  { label: "Kingdoms, archaeology and lands beyond", short: "Kingdoms and digs", colour: "#e6d36a", cats: [13, 14, 18] },
  { label: "Laws, nation and what is foretold", short: "Law and prophecy", colour: "#ef7f7f", cats: [20, 19] },
];
const kindOf = (e: AgeEvent) => Math.max(0, KINDS.findIndex((k) => k.cats.includes(e.cats[0])));
const TRACKS: Record<Track, { label: string; short: string; colour: string; note: string }> = {
  traditional: { label: "Traditional chronology", short: "Traditional", colour: "#f0a24b", note: "Sacred narrative and traditional counts, not archaeological dates." },
  history: { label: "Documented history", short: "Documented", colour: "#7fd1a0", note: "Dated from inscriptions, texts, excavations or scholarship." },
  future: { label: "Foretold and scheduled", short: "Foretold", colour: "#ef7f7f", note: "Scriptural promises, recurring cycles and dated gatherings. Never a forecast." },
};
const GAP = 2, r2 = (n: number) => Math.round(n * 100) / 100;
// rounded so the server and the browser print identical coordinates (avoids a hydration mismatch)
const pt = (r: number, deg: number): [number, number] => [r2(r * Math.sin((deg * Math.PI) / 180)), r2(-r * Math.cos((deg * Math.PI) / 180))];
const arc = (r: number, a0: number, a1: number) => { const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1); return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`; };
const Icon = ({ d }: { d: string }) => <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;
const sector = (r0: number, r1: number, a0: number, a1: number) => { const [x0, y0] = pt(r1, a0), [x1, y1] = pt(r1, a1), [x2, y2] = pt(r0, a1), [x3, y3] = pt(r0, a0), big = a1 - a0 > 180 ? 1 : 0; return `M${x0},${y0} A${r1},${r1} 0 ${big} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${big} 0 ${x3},${y3} Z`; };
const trunc = (t: string, n: number) => (t.length > n ? t.slice(0, n - 1) + "…" : t);
const short = (when: string) => trunc(when.split(/[;(]/)[0].trim(), 30);
const SUBCOL = ["#f0a24b", "#6fb7e9", "#d98ad6", "#7fd1a0", "#e6d36a", "#ef7f7f", "#b49cf0"];
const scroll = "[scrollbar-width:thin] [scrollbar-color:#c79a46_transparent] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-thumb]:bg-[#c79a46]/60 [&::-webkit-scrollbar-track]:bg-white/5";

const tone = (e: Evidence) => /documented|supported/.test(e) ? "bg-emerald-400/15 text-emerald-200 border-emerald-300/30"
  : /estimated|calculated/.test(e) ? "bg-sky-400/15 text-sky-200 border-sky-300/30"
  : /Contested/.test(e) ? "bg-rose-400/15 text-rose-200 border-rose-300/30" : "bg-amber-400/15 text-amber-200 border-amber-300/30";

export function Ages() {
  const [selId, setSelId] = useState<string>(() => EVENTS.find((x) => x.id.startsWith("vivekananda-at-the-parliament") || x.id === "chicago-1893")?.id ?? EVENTS[0].id);
  const [cats, setCats] = useState<number[]>([]);
  const [evid, setEvid] = useState<Evidence[]>([]);
  const [q, setQ] = useState("");
  const [filters, setFilters] = useState(false);
  const [zoom, setZoom] = useState(1);
  const listRef = useRef<HTMLUListElement>(null), detailRef = useRef<HTMLElement>(null), detailScroll = useRef<HTMLDivElement>(null);

  const match = (x: AgeEvent) => (!cats.length || x.cats.some((c) => cats.includes(c))) && (!evid.length || x.evidence.some((v) => evid.includes(v))) &&
    (!q.trim() || `${x.title} ${x.sa ?? ""} ${x.text} ${x.place ?? ""} ${x.when} ${x.sub ?? ""}`.toLowerCase().includes(q.trim().toLowerCase()));
  const visible = useMemo(() => EVENTS.filter(match), [cats, evid, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const e = EVENTS.find((x) => x.id === selId) ?? EVENTS[0];
  const sel = EVENTS.indexOf(e), pos = visible.indexOf(e);
  const era = ERAS[e.era ?? 0];

  // wheel layout: every record gets a slot, with a small gap where the chronology changes track
  const layout = useMemo(() => {
    const slots: number[] = []; let n = 0;
    EVENTS.forEach((x, i) => { if (i && x.track !== EVENTS[i - 1].track) n += GAP; slots.push(n++); });
    return { slots, total: n + GAP };
  }, []);
  const angle = (i: number) => r2((layout.slots[i] / layout.total) * 360);
  const ring = (k: number) => 56 + k * 19;
  const eraArcs = useMemo(() => ERAS.map((er) => { const idx = EVENTS.map((x, i) => (x.era === er.id ? i : -1)).filter((i) => i >= 0); return { er, a0: angle(idx[0]) - 0.35, a1: angle(idx[idx.length - 1]) + 0.35, track: EVENTS[idx[0]].track }; }), [layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const subGroups = useMemo(() => {
    const names = [...new Set(EVENTS.filter((x) => x.era === e.era).map((x) => x.sub!))];
    return names.map((name, k) => { const idx = EVENTS.map((x, i) => (x.era === e.era && x.sub === name ? i : -1)).filter((i) => i >= 0); return { name, k, idx, a0: angle(idx[0]) - 0.3, a1: angle(idx[idx.length - 1]) + 0.3 }; });
  }, [e.era, layout]); // eslint-disable-line react-hooks/exhaustive-deps
  const subNow = subGroups.find((g) => g.name === e.sub);

  useEffect(() => { listRef.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest" }); detailScroll.current?.scrollTo({ top: 0 }); }, [e.id]);
  const go = (id: string, fromList = false) => { setSelId(id); if (fromList && typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const step = (d: number) => { if (visible.length) go(visible[Math.min(visible.length - 1, Math.max(0, pos < 0 ? 0 : pos + d))].id); };
  const jump = (pick: (x: AgeEvent) => boolean) => { const hit = visible.find(pick) ?? EVENTS.find(pick); if (hit) go(hit.id); };
  const toggle = <T,>(list: T[], v: T, set: (x: T[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const people = (e.people ?? []).filter((p) => byId.has(p)), pic = people.find((p) => IMAGES[p]), evPic = PICS[e.id];
  const texts = (e.texts ?? []).map((id) => TEXTS.find((t) => t.id === id)!).filter(Boolean);
  const near = e.track === "history" ? EVENTS.filter((x) => x.track === "history" && x !== e && Math.abs(x.year - e.year) <= 40 && x.era === e.era).slice(0, 8) : [];
  const siblings = EVENTS.filter((x) => x.era === e.era && x.sub === e.sub);
  const eraCount = EVENTS.filter((x) => x.era === e.era).length;
  const eraPic = firstPic(EVENTS.filter((x) => x.era === e.era)), subPic = firstPic(siblings);
  const subEssay = SUB_ESSAYS[`${e.era}|${e.sub}`], eraEssay = ERA_ESSAYS[e.era ?? 0];
  const sibPeople = [...new Set(siblings.flatMap((x) => x.people ?? []).filter((p) => byId.has(p)))].slice(0, 14);
  const tr = TRACKS[e.track], rot = r2(90 - angle(Math.max(0, sel)));
  const btn = "rounded-full border border-white/20 px-3.5 py-1.5 text-sm text-[#efe7d6] hover:border-[#c79a46]";
  const chip = (on: boolean) => `rounded-full border px-3 py-1 text-[13px] ${on ? "border-[#c79a46] bg-[#c79a46] text-[#0b1226]" : "border-white/20 hover:border-[#c79a46]/70"}`;

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-[#c79a46]/40 bg-[#0a0d16] [&_*]:![text-shadow:none] text-[#efe7d6] selection:bg-[#c79a46]/40 selection:text-white lg:h-[calc(100dvh-7rem)] lg:min-h-[620px] lg:max-h-[860px] [&_a]:underline-offset-4 [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-[#e3b861] [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-[#e3b861] [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-[#e3b861]" style={{ ["--ivory" as string]: "#efe7d6" }}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 p-3">
        <input value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Search a name, text, place or date…" aria-label="Search events" className="min-w-0 flex-1 basis-60 !rounded-full !border-white/20 !bg-white/5 px-5 py-2 !text-[#efe7d6] placeholder:text-[#efe7d6]/50" />
        <button type="button" className={btn} onClick={() => visible[0] && go(visible[0].id)}>First</button>
        <button type="button" className={btn} onClick={() => { const h = visible.filter((x) => x.track === "history" && x.year <= 2026).pop(); if (h) go(h.id); }}>Today</button>
        <button type="button" className={btn} onClick={() => visible.length && go(visible[visible.length - 1].id)}>Last</button>
        <button type="button" aria-expanded={filters} className={`${btn} ${cats.length + evid.length ? "!border-[#c79a46] text-[#e3b861]" : ""}`} onClick={() => setFilters(!filters)}>Filter kinds{cats.length + evid.length ? ` (${cats.length + evid.length})` : ""}</button>
      </div>

      {filters && <div className={`max-h-56 space-y-3 overflow-y-auto border-b border-white/10 bg-white/[0.03] p-4 text-sm ${scroll}`}>
        <div><p className="font-semibold text-[#e3b861]">Categories {cats.length > 0 && <button type="button" className="ml-2 font-normal underline" onClick={() => setCats([])}>clear</button>}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{CATEGORIES.map((c, i) => <button key={c} type="button" aria-pressed={cats.includes(i + 1)} onClick={() => toggle(cats, i + 1, setCats)} className={chip(cats.includes(i + 1))}>{String(i + 1).padStart(2, "0")} {c} · {EVENTS.filter((x) => x.cats.includes(i + 1)).length}</button>)}</div></div>
        <div><p className="font-semibold text-[#e3b861]">Evidence {evid.length > 0 && <button type="button" className="ml-2 font-normal underline" onClick={() => setEvid([])}>clear</button>}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{EVIDENCE.map((x) => <button key={x} type="button" aria-pressed={evid.includes(x)} onClick={() => toggle(evid, x, setEvid)} className={chip(evid.includes(x))}>{x}</button>)}</div></div>
      </div>}

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,32rem)_minmax(0,18rem)_minmax(0,1fr)]">
        {/* 1 · the wheel, with its key beside it */}
        <section aria-label="Circular calendar" className="relative flex flex-col items-center justify-center gap-2 border-b border-white/10 bg-[radial-gradient(circle_at_60%_50%,#1a1424,#0a0d16_70%)] p-3 sm:flex-row lg:border-b-0 lg:border-r">
          <div className="grid w-full grid-cols-2 gap-x-4 gap-y-1 text-[11px] text-[#efe7d6]/80 sm:w-28 sm:shrink-0 sm:grid-cols-1">
            {KINDS.map((k) => <p key={k.label} title={k.label} className="flex items-center gap-1.5"><span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: k.colour }} />{k.short}</p>)}
            <p className="mt-1 hidden border-t border-white/10 pt-1 sm:block" aria-hidden="true" />
            {(Object.keys(TRACKS) as Track[]).map((t) => <p key={t} title={`${TRACKS[t].label}: ${TRACKS[t].note}`} className="flex items-center gap-1.5"><span aria-hidden="true" className="h-1 w-3.5 shrink-0 rounded" style={{ background: TRACKS[t].colour }} />{TRACKS[t].short}</p>)}
            <p className="col-span-2 mt-1 text-[10px] text-[#efe7d6]/50 sm:col-span-1">Not to scale. {EVENTS.length} records.</p>
          </div>
          <div className="relative w-full max-w-[24rem] sm:max-w-none sm:flex-1">
            <div className="absolute right-0 top-0 z-10 flex flex-col gap-2">
              <button type="button" aria-label="Zoom in" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" onClick={() => setZoom(Math.min(1.6, r2(zoom + 0.2)))}><Icon d="M12 5v14M5 12h14" /></button>
              <button type="button" aria-label="Zoom out" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" onClick={() => setZoom(Math.max(0.8, r2(zoom - 0.2)))}><Icon d="M5 12h14" /></button>
              <button type="button" aria-label="Reset zoom" className="grid size-10 place-items-center rounded-full bg-white/10 hover:bg-white/20" onClick={() => setZoom(1)}><Icon d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></button>
            </div>
            <svg viewBox="-228 -228 456 456" role="img" aria-label={`Wheel of ${EVENTS.length} records. Selected: ${e.title}`} className="mx-auto w-full" style={{ transform: `scale(${zoom})`, transition: "transform .4s" }}>
              <defs>
                <radialGradient id="wheel-bg" r="1"><stop offset="0" stopColor="#1b2140" /><stop offset=".55" stopColor="#101528" /><stop offset="1" stopColor="#0a0d16" /></radialGradient>
                <radialGradient id="wheel-core" r="1"><stop offset="0" stopColor="#e3b861" stopOpacity=".35" /><stop offset="1" stopColor="#e3b861" stopOpacity="0" /></radialGradient>
                <filter id="wheel-glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="3.2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              <circle r="200" fill="url(#wheel-bg)" />
              <circle r="216" fill="none" stroke={GOLD} strokeOpacity=".25" strokeWidth=".8" />
              <circle r="200" fill="none" stroke={GOLD} strokeOpacity=".6" strokeWidth="1.2" />
              <circle r="52" fill="url(#wheel-core)" />
              {/* a dharma-chakra of 24 spokes behind the records, as the wheel's own emblem */}
              <g aria-hidden="true" stroke={GOLD} strokeOpacity=".07">
                {Array.from({ length: 24 }, (_, i) => { const [x1, y1] = pt(52, i * 15 + 7.5), [x2, y2] = pt(198, i * 15 + 7.5); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
                {Array.from({ length: 24 }, (_, i) => { const [cx, cy] = pt(104, i * 15 + 7.5); return <circle key={i} cx={cx} cy={cy} r="1.1" fill={GOLD} fillOpacity=".12" stroke="none" />; })}
              </g>
              <g className="transition-transform duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none" style={{ transform: `rotate(${rot}deg)` }}>
                {Array.from({ length: 36 }, (_, i) => { const [x1, y1] = pt(200, i * 10), [x2, y2] = pt(i % 3 ? 206 : 212, i * 10); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={GOLD} strokeOpacity=".5" />; })}
                {subNow && <path d={sector(48, 200, subNow.a0, subNow.a1)} fill={SUBCOL[subNow.k % SUBCOL.length]} opacity=".1" />}
                {KINDS.map((_, k) => <circle key={k} r={ring(k)} fill="none" stroke="#fff" strokeOpacity=".09" strokeDasharray="1 3" />)}
                {eraArcs.map(({ er, a0 }) => { const [x1, y1] = pt(48, a0 + 0.35), [x2, y2] = pt(200, a0 + 0.35); return <line key={`d${er.id}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fff" strokeOpacity={er.id === e.era ? 0.22 : 0.07} />; })}
                {eraArcs.map(({ er, a0, a1, track }) => <path key={er.id} d={arc(194, a0, a1)} fill="none" stroke={TRACKS[track].colour} strokeWidth={er.id === e.era ? 5 : 2.5} strokeLinecap="round" opacity={er.id === e.era ? 1 : 0.4}><title>{er.name}</title></path>)}
                {subGroups.length > 1 && subGroups.map((g) => <path key={g.name} d={arc(184, g.a0, g.a1)} fill="none" stroke={SUBCOL[g.k % SUBCOL.length]} strokeWidth={g === subNow ? 4 : 2} strokeLinecap="round" opacity={g === subNow ? 1 : 0.45}><title>{g.name}</title></path>)}
                {EVENTS.map((x, i) => {
                  const [cx, cy] = pt(ring(kindOf(x)), angle(i)), on = x === e, shown = match(x), inEra = x.era === e.era;
                  return <g key={x.id}>
                    {on && <circle cx={cx} cy={cy} r="11" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1"><animate attributeName="r" values="8;14;8" dur="2.4s" repeatCount="indefinite" /><animate attributeName="opacity" values=".8;0;.8" dur="2.4s" repeatCount="indefinite" /></circle>}
                    <circle cx={cx} cy={cy} r={on ? 6 : x.sub === e.sub && inEra ? 3.2 : 2.3} fill={KINDS[kindOf(x)].colour} opacity={!shown ? 0.1 : inEra ? 1 : 0.55} stroke={on ? "#fff" : "none"} strokeWidth="2" filter={on ? "url(#wheel-glow)" : undefined} />
                    <circle cx={cx} cy={cy} r="5" fill="transparent" className="cursor-pointer" onClick={() => go(x.id)}><title>{x.title}</title></circle>
                  </g>;
                })}
              </g>
              <line x1={r2(pt(ring(kindOf(e)), 90)[0] + 9)} y1="0" x2="206" y2="0" stroke={GOLD} strokeDasharray="3 4" opacity=".9" />
              <path d="M222,0 L209,-6.5 L209,6.5 Z" fill="#e3b861" />
              <circle r="51" fill="#0a0d16" stroke={GOLD} strokeOpacity=".65" />
              <circle r="48" fill="none" stroke="#fff" strokeOpacity=".08" />
              <g aria-hidden="true" stroke={GOLD} strokeOpacity=".35" strokeWidth=".6">{Array.from({ length: 24 }, (_, i) => { const [x1, y1] = pt(45, i * 15), [x2, y2] = pt(48, i * 15); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />; })}</g>
              <path d={arc(46, 0, Math.max(0.5, (r2((sel + 1) / EVENTS.length * 359.9))))} fill="none" stroke="#e3b861" strokeWidth="2.5" strokeLinecap="round" opacity=".9" />
              <text x="0" y="-26" textAnchor="middle" fill="#e3b861" fontSize="11" opacity=".9" lang="sa" aria-hidden="true">ॐ</text>
              <text x="0" y="-10" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="600">{trunc(short(e.when), 22)}</text>
              <text x="0" y="4" textAnchor="middle" fill="#e3b861" fontSize="7.5" letterSpacing=".3">{(era.short.length < era.name.length && era.name.length > 18 ? era.short : era.name).toUpperCase().slice(0, 20)}</text>
              <text x="0" y="18" textAnchor="middle" fill="#fff" fontSize="7.5" opacity=".6">{pos >= 0 ? `${pos + 1} of ${visible.length}` : `${sel + 1} of ${EVENTS.length}`}</text>
            </svg>
          </div>
        </section>

        {/* 2 · the records, grouped by era and sub-category */}
        <section aria-label="Records in order" className="flex max-h-[440px] min-h-0 flex-col border-b border-white/10 lg:max-h-none lg:border-b-0 lg:border-r">
          <ul ref={listRef} onKeyDown={(ev) => { if (ev.key === "ArrowDown") { ev.preventDefault(); step(1); } if (ev.key === "ArrowUp") { ev.preventDefault(); step(-1); } }} className={`min-h-0 flex-1 overflow-y-auto ${scroll}`}>
            {visible.map((x, n) => {
              const prev = visible[n - 1], newEra = !prev || prev.era !== x.era, newSub = newEra || prev.sub !== x.sub;
              return (
                <li key={x.id}>
                  {newEra && <button type="button" onClick={() => jump((y) => y.era === x.era)} className="sticky top-0 z-20 flex w-full items-baseline justify-between bg-[#12172a] px-4 py-2 text-left font-serif text-[15px] text-[#e3b861]"><span>{ERAS[x.era!].name}</span><span className="text-[11px] text-[#efe7d6]/60">{ERAS[x.era!].span}</span></button>}
                  {newSub && <p className={`px-4 pb-0.5 pt-2.5 text-[11px] uppercase tracking-wide ${x.era === e.era && x.sub === e.sub ? "text-[#f0a24b]" : "text-[#efe7d6]/50"}`}>{x.sub}</p>}
                  <button type="button" aria-current={x === e} onClick={() => go(x.id, true)} className={`flex w-full gap-3 border-l-2 px-4 py-2 text-left ${x === e ? "border-[#e3b861] bg-[#c79a46]/15" : "border-transparent hover:bg-white/5"}`}>
                    <span aria-hidden="true" className="mt-1.5 size-2.5 shrink-0 rounded-full" style={{ background: KINDS[kindOf(x)].colour }} />
                    <span className="min-w-0"><span className={`block text-xs ${x === e ? "text-[#e3b861]" : "text-[#e3b861]/70"}`}>{short(x.when)}</span>
                      <span className={`block font-serif text-[16px] leading-snug ${x === e ? "text-white" : "text-[#efe7d6]/85"}`}>{x.title}</span></span></button>
                </li>
              );
            })}
            {!visible.length && <li className="p-4 text-sm text-[#efe7d6]/70">No records match these filters.</li>}
          </ul>
        </section>

        {/* 3 · the record, with the era and sub-category it belongs to */}
        <article ref={detailRef} aria-live="polite" className="scroll-mt-28 min-h-0 min-w-0 lg:overflow-hidden">
          <div ref={detailScroll} tabIndex={0} aria-label={`Details: ${e.title}`} className={`h-full overflow-y-auto p-5 sm:p-7 ${scroll}`}>
            <div className="sticky -top-5 z-10 -mx-5 -mt-5 mb-3 flex gap-1 border-b border-white/10 bg-[#0a0d16]/95 px-5 py-2 text-sm backdrop-blur sm:-mx-7 sm:-mt-7 sm:px-7" role="group" aria-label="Jump to">
              {[["This record", "rec"], [e.sub ?? "Sub-category", "sub"], [era.short, "era"]].map(([label, id]) => <button key={id} type="button" onClick={() => id === "rec" ? detailScroll.current?.scrollTo({ top: 0, behavior: "smooth" }) : document.getElementById(`ages-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })} className="max-w-[10rem] truncate rounded-full border border-white/15 px-3 py-1 text-[#efe7d6]/85 hover:border-[#c79a46]">{label}</button>)}
            </div>
            <p className="flex flex-wrap items-center gap-x-2 text-sm text-[#e3b861]"><span aria-hidden="true" className="size-2 rounded-full" style={{ background: KINDS[kindOf(e)].colour }} />{era.name}<span className="text-[#efe7d6]/40">/</span>{e.sub}</p>
            <p className="mt-3 font-serif text-4xl leading-tight text-[#f0a24b] sm:text-5xl">{e.when}</p>
            <p className="mt-1 text-sm text-[#efe7d6]/70">{tr.label}{e.place ? ` · ${e.place}` : ""}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{e.evidence.map((x) => <span key={x} className={`rounded-full border px-2.5 py-0.5 text-[11px] ${tone(x)}`}>{x}</span>)}</div>
            <h3 className="mt-5 font-serif text-3xl leading-tight text-[#fff6e0]">{e.title}{e.sa && <span className="ml-2 text-xl text-[#efe7d6]/65" lang="sa">{e.sa}</span>}</h3>
            <div className={`mt-4 ${evPic || pic ? "grid gap-4 sm:grid-cols-[11rem_1fr]" : ""}`}>
              {evPic ? <Fig pic={evPic} alt={`Related picture: ${evPic.article}`} /> : pic && <figure>{/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMAGES[pic]} alt={`Artistic depiction of ${byId.get(pic)!.name}`} loading="lazy" referrerPolicy="no-referrer" className="aspect-[4/5] w-full rounded-lg object-cover object-top" />
                <figcaption className="mt-1 text-[11px] text-[#efe7d6]/55">Depiction of {byId.get(pic)!.name}, Wikimedia Commons. Not a documented portrait.</figcaption></figure>}
              <p className="font-serif text-lg leading-relaxed text-[#efe7d6]/90">{e.text}</p>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p><span className="font-semibold text-[#e3b861]">Why it matters. </span>{e.why}</p>
              {people.length > 0 && <p><span className="font-semibold text-[#e3b861]">In the Divine Library: </span>{people.map((p, i) => <span key={p}>{i ? ", " : ""}<Link className="underline decoration-dotted" href={`/library/deck#${p}`}>{byId.get(p)!.name}</Link></span>)}</p>}
              {texts.length > 0 && <p><span className="font-semibold text-[#e3b861]">Texts to read: </span>{texts.map((t, i) => <span key={t.id}>{i ? ", " : ""}<Link className="underline decoration-dotted" href={`/library/deck#${t.cards[0]}`}>{t.title}</Link></span>)}</p>}
              {near.length > 0 && <p><span className="font-semibold text-[#e3b861]">Nearby in time: </span>{near.map((x, n) => <span key={x.id}>{n ? ", " : ""}<button type="button" className="underline decoration-dotted" onClick={() => go(x.id)}>{x.title}</button></span>)}</p>}
              <div><p className="font-semibold text-[#e3b861]">Sources</p><ul className="list-disc pl-5">{e.sources.map(([label, url]) => <li key={url}><a className="underline" target="_blank" rel="noopener noreferrer" href={url}>{label}</a></li>)}</ul></div>
              <p className="text-xs text-[#efe7d6]/55">{tr.note} First draft from public reference works, in my own words, not yet reviewed by a scholar. Check the sources before relying on a date.</p>
            </div>

            <section id="ages-sub" className="mt-7 scroll-mt-14 rounded-2xl border border-[#c79a46]/30 bg-white/[0.04] p-4 sm:p-5" aria-label={`About ${e.sub}`}>
              <h4 className="font-serif text-2xl text-[#fff6e0]">{e.sub}</h4>
              <p className="mt-1 text-sm text-[#e3b861]">{era.name} · {era.span}</p>
              {subPic && <Fig pic={subPic} className="mt-3 max-w-sm" alt={`Related picture: ${subPic.article}`} />}
              {subEssay && <p className="mt-3 text-[15px] leading-relaxed text-[#efe7d6]/90">{subEssay}</p>}
              <p className="mt-3 text-sm leading-relaxed text-[#efe7d6]/75">This sub-category holds {siblings.length} of the {eraCount} records in this era, from “{siblings[0].title}” to “{siblings[siblings.length - 1].title}”. Pick any record below to turn the wheel to it.</p>
              <ul className="mt-3 space-y-1">{siblings.map((x) => <li key={x.id}><button type="button" aria-current={x === e} onClick={() => go(x.id)} className={`w-full rounded-lg px-3 py-1.5 text-left text-sm ${x === e ? "bg-[#c79a46]/20 text-white" : "text-[#efe7d6]/85 hover:bg-white/5"}`}><span className="text-[#e3b861]/80">{short(x.when)}</span> · {x.title}</button></li>)}</ul>
              {sibPeople.length > 0 && <p className="mt-3 text-sm"><span className="font-semibold text-[#e3b861]">Figures here: </span>{sibPeople.map((p, i) => <span key={p}>{i ? ", " : ""}<Link className="underline decoration-dotted" href={`/library/deck#${p}`}>{byId.get(p)!.name}</Link></span>)}</p>}
            </section>
            <section id="ages-era" className="mt-4 scroll-mt-14 rounded-2xl border border-white/10 p-4 sm:p-5" aria-label={`About ${era.name}`}>
              <h4 className="font-serif text-2xl text-[#fff6e0]">{era.name}</h4>
              <p className="mt-1 text-sm text-[#e3b861]">{era.span} · {eraCount} records</p>
              {eraPic && <Fig pic={eraPic} className="mt-3 max-w-sm" alt={`Related picture: ${eraPic.article}`} />}
              {eraEssay.map((para, i) => <p key={i} className="mt-3 text-[15px] leading-relaxed text-[#efe7d6]/90">{para}</p>)}
              <p className="mt-3 text-xs text-[#efe7d6]/55">Written in my own words from public reference works. Not yet reviewed by a scholar.</p>
              <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Sub-categories of this era">
                {subGroups.map((g) => <button key={g.name} type="button" aria-pressed={g === subNow} onClick={() => go(EVENTS[g.idx[0]].id)} className={chip(g === subNow)}>{g.name} · {g.idx.length}</button>)}
              </div>
            </section>
            <div aria-hidden="true" className="pointer-events-none sticky -bottom-7 -mx-7 mt-2 hidden h-10 bg-gradient-to-t from-[#0a0d16] to-transparent lg:block" />
          </div>
        </article>
      </div>

      {/* the eras, on one line, following the wheel */}
      <nav aria-label="Ages" className="flex flex-wrap justify-between gap-x-1 gap-y-1 border-t border-white/10 px-3 py-2.5 lg:flex-nowrap lg:overflow-x-auto [&::-webkit-scrollbar]:hidden">
        {ERAS.map((er) => <button key={er.id} type="button" title={`${er.name} · ${er.span}`} aria-current={er.id === e.era} onClick={() => jump((x) => x.era === er.id)} className={`shrink-0 border-b-2 px-1 pb-1 text-[12px] 2xl:px-1.5 2xl:text-[13px] ${er.id === e.era ? "border-[#f0a24b] text-[#f0a24b]" : "border-transparent text-[#efe7d6]/65 hover:text-white"}`}>{er.short}</button>)}
      </nav>
    </div>
  );
}
