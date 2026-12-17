"use client";
import type { CardOfDay } from "@/lib/card-of-day";
import { Reveal } from "@/components/fx";
import { textsForCard } from "@/data/treasure-links";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { STORIES } from "@/data/library-stories";
import { TEXTS, type TextMeta } from "@/data/library-texts";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { IMAGES, RELATIONS, sectionsOf, byId, FIGURES, findPath, GROUPS, JOURNEYS, LENSES, LINKS, linksOf, STARTERS, type Figure, type Group } from "@/data/library";

const TABS = ["Universe", "Journeys", "My cards", "Connect two"] as const;

type Info = { title: string; text: string; credit?: { by: string; licence: string; page: string } };
// Wikipedia introductions and picture credits are fetched only when a card is first read.
let infoLoad: Promise<Record<string, Info>> | undefined;
function useInfo(id: string) {
  const [info, setInfo] = useState<Record<string, Info>>({});
  useEffect(() => {
    infoLoad ??= fetch("/library/info.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch(() => { infoLoad = undefined; return {}; });
    let live = true;
    infoLoad!.then((all) => { if (live) setInfo(all); });
    return () => { live = false; };
  }, []);
  return info[id];
}

type Verses = Record<string, { lines: string[]; total: number; page: string }>;
let textsLoad: Promise<Verses> | undefined;
function useVerses() {
  const [all, setAll] = useState<Verses>({});
  useEffect(() => {
    textsLoad ??= fetch("/library/texts.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch(() => { textsLoad = undefined; return {}; });
    let live = true;
    textsLoad!.then((v) => { if (live) setAll(v); });
    return () => { live = false; };
  }, []);
  return all;
}

/** The hymns and verses about a card, to read here. The Sanskrit is from Sanskrit Wikisource (CC BY-SA 4.0), with the page it came from. */
function TextsToRead({ f }: { f: Figure }) {
  const mine = TEXTS.filter((t) => t.cards.includes(f.id)), verses = useVerses(), treasure = textsForCard(f.id);
  if (!mine.length && !treasure.length) return null;
  return (<>
    {mine.length > 0 && <>
      <h3 className="mt-5 font-serif text-lg text-ivory">Texts to read ({mine.length})</h3>
      <ul className="mt-1 space-y-2">
        {mine.map((t) => <TextItem key={t.id} t={t} v={verses[t.id]} />)}
      </ul>
    </>}
    {treasure.length > 0 && <>
      <h3 className="mt-5 font-serif text-lg text-ivory">In the Treasure ({treasure.length})</h3>
      <p className="mt-1 flex flex-wrap gap-2 text-sm">{treasure.map((t) => <Link key={t.id} href={`/library/treasure/${t.id}`} className="rounded-full border border-ivory/30 px-3 py-1 hover:border-[#c79a46]">{t.title}</Link>)}</p>
    </>}
  </>);
}

function TextItem({ t, v }: { t: TextMeta; v?: Verses[string] }) {
  return (
    <li><details className="rounded-xl border border-ivory/20 p-3">
      <summary className="cursor-pointer"><span className="font-semibold text-ivory">{t.title}</span> <span className="ml-1 rounded-full bg-ivory/10 px-2 py-0.5 text-[11px] uppercase tracking-wide text-ivory/70">{t.kind}</span>
        {t.by && <span className="ml-1 text-xs text-ivory/60">{t.by}</span>}
        <span className="mt-1 block text-sm font-normal text-ivory/75">{t.summary}</span></summary>
      {v ? (<>
        <div lang="sa" className="mt-3 max-h-80 space-y-1 overflow-y-auto rounded-lg bg-ivory/10 p-3 font-serif text-lg leading-relaxed text-ivory">
          {v.lines.map((l, i) => <p key={i}>{l}</p>)}
        </div>
        <p className="mt-2 text-xs text-ivory/60">{v.lines.length < v.total ? `The first ${v.lines.length} of ${v.total} lines. ` : ""}Sanskrit text from <a className="underline" target="_blank" rel="noopener noreferrer" href={`https://sa.wikisource.org/wiki/${encodeURIComponent(v.page.replace(/ /g, "_"))}`}>Sanskrit Wikisource: {v.page}</a>, CC BY-SA 4.0, as typed by its contributors, so check against a printed edition. The summary above is original.</p>
      </>) : <p className="mt-2 text-sm text-ivory/60">Loading the text…</p>}
    </details></li>
  );
}

/** A drawn mandala in the deck's colour, with the name inside, for cards without a free picture. */
function Emblem({ f, className }: { f: Figure; className: string }) {
  const ink = GROUPS[f.group].ink, mark = (f.deva || f.name).slice(0, 2);
  return (
    <span aria-hidden="true" className={`${className} relative flex items-center justify-center overflow-hidden`} style={{ background: `linear-gradient(160deg, ${ink}1f, ${ink}0a)` }}>
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 size-full" fill="none" stroke={ink} strokeWidth="1.1" opacity="0.55">
        {Array.from({ length: 16 }, (_, i) => <ellipse key={i} rx="9" ry="46" cy="-52" transform={`rotate(${i * 22.5})`} />)}
        {Array.from({ length: 8 }, (_, i) => <ellipse key={i} rx="7" ry="30" cy="-34" transform={`rotate(${i * 45 + 22.5})`} strokeWidth="1.6" />)}
        <circle r="92" strokeDasharray="2 5" /><circle r="62" /><circle r="22" strokeWidth="1.6" />
      </svg>
      <span className="relative font-serif text-4xl font-semibold" style={{ color: ink }} lang={f.deva ? "hi" : "en"}>{mark}</span>
    </span>
  );
}

function Picture({ f, className }: { f: Figure; className: string }) {
  const src = IMAGES[f.id];
  // cards without a free picture show their name in the deck colour
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" className={`${className} object-cover object-top`} />;
  }
  return <Emblem f={f} className={className} />;
}

// Cards the visitor has added are kept in this browser only.
const SAVED = "ss-library-cards";
const savedText = () => { try { return localStorage.getItem(SAVED) ?? ""; } catch { return ""; } };
const subscribeSaved = (cb: () => void) => { window.addEventListener(SAVED, cb); window.addEventListener("storage", cb); return () => { window.removeEventListener(SAVED, cb); window.removeEventListener("storage", cb); }; };
const useSaved = () => useSyncExternalStore(subscribeSaved, savedText, () => "").split(",").filter((id) => byId.has(id));
function setSaved(ids: string[]) {
  try { localStorage.setItem(SAVED, ids.join(",")); } catch { /* storage is blocked: nothing to keep */ }
  window.dispatchEvent(new Event(SAVED));
}

// The open card lives in the address (#rama), so it can be shared.
const subscribe = (cb: () => void) => { window.addEventListener("hashchange", cb); return () => window.removeEventListener("hashchange", cb); };
// In the Universe a card opens in a panel beside the map (so the map stays in view); everywhere else it opens as its own page,
// the way a ceremony opens from Services. Navigation goes through a real link so the page transition runs.
let inUniverse = false;
function openCard(id: string) {
  if (id && !inUniverse) { goCard(id); return; }
  history.replaceState(history.state, "", id ? `#${id}` : location.pathname);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}
// set by <CardRouter /> in the library layout; cards open with the router directly, so there is no animation to wait for
let navigate: ((href: string) => void) | undefined, prefetch: ((href: string) => void) | undefined;
export function CardRouter() {
  const router = useRouter();
  useEffect(() => { navigate = (href) => router.push(href); prefetch = (href) => router.prefetch(href); return () => { navigate = prefetch = undefined; }; }, [router]);
  return null;
}
function goCard(id: string) {
  navigate?.(`/library/card/${id}`); // the router is ready as soon as the library layout has loaded
}
const warm = (id: string) => { if (!inUniverse) prefetch?.(`/library/card/${id}`); };

function Card({ f }: { f: Figure }) {
  return (
    <button type="button" onClick={() => openCard(f.id)} onPointerEnter={() => warm(f.id)} onFocus={() => warm(f.id)} data-billboard={IMAGES[f.id]} data-title={f.name} className="glass block h-full w-full overflow-hidden text-left" style={{ borderTop: `3px solid ${GROUPS[f.group].ink}` }}>
      <Picture f={f} className="aspect-[4/5] w-full" />
      <span className="block p-3">
        <span className="block font-semibold text-ivory">{f.name}</span>
        {f.deva && <span className="block font-serif text-ivory/80" lang="hi">{f.deva}</span>}
        <span className="mt-1 block text-xs font-semibold uppercase tracking-wide" style={{ color: GROUPS[f.group].ink }}>{GROUPS[f.group].label}</span>
        <span className="mt-2 line-clamp-3 block text-sm leading-snug text-ivory/75">{f.about}</span>
        <span className="mt-2 block text-xs text-ivory/55">{linksOf(f.id).length} connections</span>
      </span>
    </button>
  );
}

type Vec = [number, number, number];

/** Points spread evenly over a ball of the given size. */
const onSphere = (i: number, n: number, size: number): Vec => {
  const y = n === 1 ? 0 : 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.4;
  return [Math.cos(a) * r * size, y * size, Math.sin(a) * r * size];
};

type Hub = { centre: Vec; radius: number };

/** "All", the brahmand: each deck is a cluster. Decks that share many connections sit close together; inside a cluster, linked cards sit close too. */
function clusterLayout() {
  const decks = Object.keys(GROUPS) as Group[];
  const between = new Map<string, number>();
  for (const [a, b] of LINKS) {
    if (!byId.has(a) || !byId.has(b)) continue;
    const ga = byId.get(a)!.group, gb = byId.get(b)!.group;
    if (ga !== gb) between.set([ga, gb].sort().join("|"), (between.get([ga, gb].sort().join("|")) ?? 0) + 1);
  }
  const hub = decks.map((_, i) => onSphere(i, decks.length, 1));
  for (let step = 0; step < 300; step++) {
    const move = hub.map(([x, y, z]): Vec => [-x * 0.01, -y * 0.01, -z * 0.01]);
    for (let i = 0; i < decks.length; i++) for (let j = i + 1; j < decks.length; j++) {
      const d = [hub[i][0] - hub[j][0], hub[i][1] - hub[j][1], hub[i][2] - hub[j][2]], len = Math.hypot(...d) || 0.01;
      const w = between.get([decks[i], decks[j]].sort().join("|")) ?? 0;
      const k = (0.03 / (len * len) - (w ? (len - (1.9 - Math.min(w, 40) * 0.025)) * 0.02 : 0)) / len;
      for (let a = 0; a < 3; a++) { move[i][a] += d[a] * k; move[j][a] -= d[a] * k; }
    }
    hub.forEach((q, i) => { for (let a = 0; a < 3; a++) q[a] += move[i][a]; });
  }
  // The whole library is one globe. Each deck takes a patch of its surface (a galaxy on the sphere), sized by its number of cards,
  // and decks that share many links sit next to each other.
  const R = 1.45, norm = (v: Vec): Vec => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const dir = hub.map((q) => norm(q));
  for (let round = 0; round < 360; round++) for (let i = 0; i < decks.length; i++) for (let j = i + 1; j < decks.length; j++) {
    const d: Vec = [dir[i][0] - dir[j][0], dir[i][1] - dir[j][1], dir[i][2] - dir[j][2]], len = Math.hypot(...d) || 0.01, push = Math.max(0, 1.1 - len) * 0.08 / len;
    for (let a2 = 0; a2 < 3; a2++) { dir[i][a2] += d[a2] * push; dir[j][a2] -= d[a2] * push; }
    dir[i] = norm(dir[i]); dir[j] = norm(dir[j]);
  }
  const total = FIGURES.length, pos = new Map<string, Vec>(), hubs = new Map<Group, Hub>();
  decks.forEach((deck, h) => {
    const members = FIGURES.filter((f) => f.group === deck), n = members.length, c = dir[h];
    const cap = Math.max(0.17, Math.acos(Math.max(-1, 1 - 2 * Math.min(0.9, (n / total) * 0.4)))); // angular radius of the patch
    // a flat frame at the patch: two directions along the surface
    const up: Vec = Math.abs(c[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const e1 = norm([c[1] * up[2] - c[2] * up[1], c[2] * up[0] - c[0] * up[2], c[0] * up[1] - c[1] * up[0]]);
    const e2: Vec = [c[1] * e1[2] - c[2] * e1[1], c[2] * e1[0] - c[0] * e1[2], c[0] * e1[1] - c[1] * e1[0]];
    // cards inside the patch: linked cards are pulled together, all are kept apart
    const p = members.map((_, i): [number, number] => { const k = Math.sqrt((i + 0.5) / n), a3 = i * 2.4; return [Math.cos(a3) * k, Math.sin(a3) * k]; });
    const at = new Map(members.map((m, i) => [m.id, i]));
    const links = LINKS.filter(([x, y]) => at.has(x) && at.has(y)).map(([x, y]) => [at.get(x)!, at.get(y)!]);
    for (let step = 0; step < 70; step++) {
      const move = p.map((): [number, number] => [0, 0]);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], d2 = dx * dx + dy * dy + 0.0004, k = 0.0009 / (d2 * Math.sqrt(d2));
        move[i][0] += dx * k; move[i][1] += dy * k; move[j][0] -= dx * k; move[j][1] -= dy * k;
      }
      for (const [i, j] of links) {
        const dx = p[i][0] - p[j][0], dy = p[i][1] - p[j][1], d = Math.hypot(dx, dy) || 0.01, k = (-(d - 0.16) * 0.04) / d;
        move[i][0] += dx * k; move[i][1] += dy * k; move[j][0] -= dx * k; move[j][1] -= dy * k;
      }
      p.forEach((q, i) => { const len = Math.hypot(...move[i]) || 1, k = Math.min(len, 0.06 * (1 - step / 70)) / len; q[0] += move[i][0] * k - q[0] * 0.015; q[1] += move[i][1] * k - q[1] * 0.015; });
    }
    const far = Math.max(...p.map((q) => Math.hypot(q[0], q[1])), 0.0001), reach = Math.tan(Math.min(cap, 1.2));
    members.forEach((m, i) => {
      const x = (p[i][0] / far) * reach, y = (p[i][1] / far) * reach;
      const v = norm([c[0] + e1[0] * x + e2[0] * y, c[1] + e1[1] * x + e2[1] * y, c[2] + e1[2] * x + e2[2] * y]);
      const lift = R * (1 + 0.035 * Math.sin(i * 1.7)); // a slight, even shimmer in depth
      pos.set(m.id, [v[0] * lift, v[1] * lift, v[2] * lift]);
    });
    hubs.set(deck, { centre: [c[0] * R, c[1] * R, c[2] * R], radius: R * Math.sin(Math.min(cap, 1.4)) });
  });
  return { pos, hubs };
}

/** A view with a centre: the more links away from it a figure is, the further out it sits. */
function ringLayout(centres: string[]) {
  const away = new Map(centres.map((c) => [c, 0]));
  for (const queue = [...centres]; queue.length; ) {
    const id = queue.shift()!;
    for (const { other } of linksOf(id)) if (!away.has(other)) { away.set(other, away.get(id)! + 1); queue.push(other); }
  }
  const rings: string[][] = [];
  for (const f of FIGURES) (rings[Math.min(away.get(f.id) ?? 4, 4)] ??= []).push(f.id);
  const pos = new Map<string, Vec>();
  rings.forEach((ids, depth) => ids.forEach((id, i) => pos.set(id, onSphere(i, ids.length, centres.length > 1 ? 0.5 + depth * 0.32 : depth * 0.42))));
  return pos;
}

type Theme = "light" | "dark";
const PAPER: Record<Theme, { bg: string; veil: string; edge: string; ink: string; halo: string }> = {
  light: { bg: "#f8f3e9", veil: "248,243,233", edge: "74,48,32", ink: "#2a170f", halo: "rgba(248,243,233,0.92)" },
  dark: { bg: "#10040a", veil: "16,4,10", edge: "255,249,240", ink: "#fff9f0", halo: "rgba(15,4,9,0.88)" },
};
const CONNECTIONS = Math.round(FIGURES.reduce((sum, f) => sum + linksOf(f.id).length, 0) / 2);

function Universe({ open }: { open?: Figure }) {
  const [lens, setLens] = useState(LENSES[0]);
  const [off, setOff] = useState<Group[]>([]);
  const theme = "dark" as Theme;
  const [deck, setDeck] = useState<Group | "">("");
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { inUniverse = true; return () => { inUniverse = false; }; }, []);
  const view = useRef({ yaw: 0.4, pitch: 0.3, zoom: 1, goal: 1 });
  const now = useRef(new Map<string, Vec>()); // where each dot is drawn, easing towards its place
  const aim = useRef<Vec>([0, 0, 0]);
  const dim = useRef(0); // 0 = everything shown, 1 = only the chosen card and its neighbours
  const { pos, hubs } = useMemo(() => (lens.centres.length ? { pos: ringLayout(lens.centres), hubs: new Map<Group, Hub>() } : clusterLayout()), [lens]);
  const pick = (g: Group | "") => setDeck((now) => (now === g ? "" : g));
  const state = useRef({ pos, hubs, off, lens, open: "", theme, deck, pick });
  useEffect(() => { state.current = { pos, hubs, off, lens, open: open?.id ?? "", theme, deck, pick }; });
  useEffect(() => { view.current.goal = deck ? 2.2 : 1; }, [deck]);

  useEffect(() => {
    const canvas = ref.current!, g = canvas.getContext("2d")!, v = view.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const glow = new Map(Object.entries(GROUPS).map(([key, { colour }]) => {
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const x = c.getContext("2d")!, fill = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      fill.addColorStop(0, `${colour}77`); fill.addColorStop(0.3, `${colour}1c`); fill.addColorStop(1, `${colour}00`);
      x.fillStyle = fill; x.fillRect(0, 0, 64, 64);
      return [key, c];
    }));
    const shade = (hex: string, k: number) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).join(",")})`;
    const bead = new Map(Object.entries(GROUPS).map(([key, { colour }]) => {
      const c = document.createElement("canvas"); c.width = c.height = 96;
      const x = c.getContext("2d")!;
      x.shadowColor = colour; x.shadowBlur = 10; // neon edge
      const body = x.createRadialGradient(40, 36, 2, 48, 48, 30);
      body.addColorStop(0, shade(colour, 0.55)); body.addColorStop(0.7, shade(colour, 0.18)); body.addColorStop(1, shade(colour, 0.08));
      x.fillStyle = body; x.beginPath(); x.arc(48, 48, 30, 0, Math.PI * 2); x.fill();
      x.shadowBlur = 0; x.lineWidth = 3.5; x.strokeStyle = colour; x.globalAlpha = 0.95; x.stroke();
      x.globalAlpha = 1; const lens = x.createRadialGradient(48, 48, 14, 48, 48, 30); lens.addColorStop(0, "rgba(255,255,255,0)"); lens.addColorStop(1, `${colour}55`);
      x.fillStyle = lens; x.beginPath(); x.arc(48, 48, 29, 0, Math.PI * 2); x.fill();
      x.fillStyle = "rgba(255,255,255,0.7)"; x.beginPath(); x.ellipse(38, 35, 9, 5, -0.7, 0, Math.PI * 2); x.fill();
      x.fillStyle = "rgba(255,255,255,0.18)"; x.beginPath(); x.ellipse(58, 62, 7, 3, -0.7, 0, Math.PI * 2); x.fill();
      return [key, c];
    }));
    const byDeck = new Map(Object.keys(GROUPS).map((g) => [g, FIGURES.filter((f) => f.group === g).map((f) => f.id)]));
    const stars = Array.from({ length: 260 }, (_, i) => [(i * 0.61803) % 1, (i * 0.7549) % 1, i % 7]);
    let dots: { id: string; x: number; y: number; z: number }[] = [], hover = "", frame = 0;
    let clusterAt: { g: Group; x: number; y: number; k: number; reach: number }[] = [];
    const fingers = new Map<number, { x: number; y: number }>();
    let moved = 0, spread = 0;

    const draw = (time: number) => {
      const { pos, hubs, off, lens, open, theme, deck } = state.current, paper = PAPER[theme], light = theme === "light";
      const w = canvas.clientWidth, h = canvas.clientHeight, d = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
      g.setTransform(d, 0, 0, d, 0, 0);
      if (light) { g.fillStyle = paper.bg; g.fillRect(0, 0, w, h); }
      else { const sky = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.7); sky.addColorStop(0, "#2c0f1d"); sky.addColorStop(1, "#0c0307"); g.fillStyle = sky; g.fillRect(0, 0, w, h);
        for (const [x, y, k] of stars) { g.fillStyle = `rgba(255,249,240,${still ? 0.25 : 0.15 + 0.2 * Math.abs(Math.sin(time / 1300 + k + x * 9))})`; g.fillRect(((x * w + v.yaw * 12 * (k + 1)) % w + w) % w, y * h, k ? 1 : 2, k ? 1 : 2); } }
      const ease = still ? 1 : 0.07;
      // an open star is framed together with its neighbours, not on its own
      let goal: number[] = [0, 0, 0];
      v.zoom += (v.goal - v.zoom) * (still ? 1 : 0.08);
      if (!open && deck && hubs.get(deck)) goal = hubs.get(deck)!.centre;
      else if (open && linksOf(open).length) {
        const around = linksOf(open).map((l) => pos.get(l.other)!);
        goal = pos.get(open)!.map((c, a) => (c + around.reduce((sum, q) => sum + q[a], 0) / around.length) / 2);
      } else if (open) goal = pos.get(open)!;
      for (let a = 0; a < 3; a++) aim.current[a] += (goal[a] - aim.current[a]) * ease;
      const scale = Math.min(w, h) * (hubs.size ? 0.2 : 0.33) * v.zoom;
      // on wide screens the open card covers the right side, so the map centres in what is left
      const middle = open && w > 720 ? (w - 340) / 2 : w / 2, centreY = open && w <= 720 ? h * 0.26 : h / 2;
      const project = (p: Vec) => {
        const x = p[0] - aim.current[0], y = p[1] - aim.current[1], z = p[2] - aim.current[2];
        const x1 = x * Math.cos(v.yaw) - z * Math.sin(v.yaw), z1 = x * Math.sin(v.yaw) + z * Math.cos(v.yaw);
        const y1 = y * Math.cos(v.pitch) - z1 * Math.sin(v.pitch), z2 = y * Math.sin(v.pitch) + z1 * Math.cos(v.pitch);
        const k = 3.5 / Math.max(1, 3.5 + z2);
        return { x: middle + x1 * scale * k, y: centreY + y1 * scale * k, z: z2, k };
      };
      dots = [];
      for (const [id, target] of pos) {
        if (off.includes(byId.get(id)!.group)) continue;
        const p = now.current.get(id) ?? (still ? [...target] as Vec : [0, 0, 0] as Vec);
        for (let a = 0; a < 3; a++) p[a] += (target[a] - p[a]) * ease;
        now.current.set(id, p);
        const q = project(p);
        dots.push({ id, x: q.x, y: q.y, z: q.z });
      }
      dots.sort((a, b) => b.z - a.z);
      const at = new Map(dots.map((p) => [p.id, p])), focus = open || hover;
      const near = new Set(focus ? [focus, ...linksOf(focus).map((l) => l.other)] : deck ? (byDeck.get(deck) ?? []) : []);
      const target = open ? 1 : deck && !hover ? 0.9 : hover ? 0.75 : 0;
      dim.current += (target - dim.current) * (still ? 1 : 0.12);

      const radius = (id: string, k: number) => (0.85 + Math.min(linksOf(id).length, 24) * 0.03 + (lens.centres.includes(id) || id === open ? 1.6 : 0)) * Math.min(k, 1.25) * Math.sqrt(v.zoom) * (light ? 1.2 : 1);
      const edge = (a: string, b: string, i: number, style: string, width: number, spark: boolean) => {
        const p = at.get(a), q = at.get(b);
        if (!p || !q) return;
        const bend = { x: (p.x + q.x) / 2 + (q.y - p.y) * 0.08, y: (p.y + q.y) / 2 - (q.x - p.x) * 0.08 };
        g.strokeStyle = style; g.lineWidth = width;
        g.beginPath(); g.moveTo(p.x, p.y); g.quadraticCurveTo(bend.x, bend.y, q.x, q.y); g.stroke();
        if (spark && !still) { // a nerve signal: a bright head with a fading tail running along the thread
          const at2 = (t: number) => { const u = 1 - t; return [u * u * p.x + 2 * u * t * bend.x + t * t * q.x, u * u * p.y + 2 * u * t * bend.y + t * t * q.y]; };
          const head = (time / 1700 + i * 0.137) % 1, tail = 9;
          const NEON = ["80,255,235", "255,90,240", "120,160,255", "170,255,110"], col = light ? "0,150,170" : NEON[i % NEON.length]; // neon, like firing neurons
          g.globalCompositeOperation = light ? "source-over" : "lighter";
          g.lineCap = "round";
          for (let j = 0; j < tail; j++) {
            const t0 = Math.max(0, head - (j + 1) * 0.012), t1 = Math.max(0, head - j * 0.012), [x0, y0] = at2(t0), [x1, y1] = at2(t1), fade = 1 - j / tail;
            g.strokeStyle = `rgba(${col},${0.55 * fade * fade})`; g.lineWidth = 0.4 + 0.9 * fade;
            g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
          }
          const [hx, hy] = at2(head), halo = g.createRadialGradient(hx, hy, 0, hx, hy, 5);
          halo.addColorStop(0, "rgba(255,255,255,0.85)"); halo.addColorStop(0.25, `rgba(${col},0.55)`); halo.addColorStop(1, `rgba(${col},0)`);
          g.fillStyle = halo; g.beginPath(); g.arc(hx, hy, 5, 0, Math.PI * 2); g.fill();
          g.lineCap = "butt"; g.globalCompositeOperation = "source-over";
        }
      };
      const node = (p: { id: string; x: number; y: number; z: number }, label: boolean) => {
        const f = byId.get(p.id)!, k = 3.5 / Math.max(1, 3.5 + p.z), main = lens.centres.includes(p.id) || p.id === open, r = radius(p.id, k);
        g.globalAlpha = Math.max(0.55, Math.min(1, k));
        if (!light) { const halo = r * (main && !still ? 3.2 + Math.sin(time / 500) * 0.5 : 1.9); g.drawImage(glow.get(f.group)!, p.x - halo, p.y - halo, halo * 2, halo * 2); }
        const body = r * 2.5; g.drawImage(bead.get(f.group)!, p.x - body / 2, p.y - body / 2, body, body);
        if (label) {
          g.font = `${main || p.id === hover ? 700 : 500} 10.5px sans-serif`; g.textAlign = "center";
          g.lineWidth = 4; g.strokeStyle = paper.halo; g.strokeText(f.name, p.x, p.y - r - 6);
          g.fillStyle = paper.ink; g.fillText(f.name, p.x, p.y - r - 6);
        }
        g.globalAlpha = 1;
      };

      // each deck's cluster glows behind its cards
      const clusters = [...hubs].map(([g, h]) => ({ g, ...project(h.centre), reach: h.radius * scale }));
      clusterAt = clusters;
      for (const c of clusters) {
        const rad = c.reach * c.k * 1.7;
        const haze = g.createRadialGradient(c.x, c.y, 0, c.x, c.y, rad);
        haze.addColorStop(0, `${light ? GROUPS[c.g].ink : GROUPS[c.g].colour}${light ? "26" : "18"}`); haze.addColorStop(1, `${light ? GROUPS[c.g].ink : GROUPS[c.g].colour}00`);
        g.fillStyle = haze; g.beginPath(); g.arc(c.x, c.y, rad, 0, Math.PI * 2); g.fill();
      }

      // 1. everything, as it is when nothing is chosen
      const hub = (id: string) => linksOf(id).length > (w > 600 ? 11 : 20) / Math.max(1, v.zoom * v.zoom);
      LINKS.forEach(([a, b], i) => edge(a, b, i, `rgba(${paper.edge},${light ? 0.2 : 0.045})`, 0.8, !focus && i % 22 === 0));
      for (const p of dots) node(p, !focus && (hubs.size ? v.zoom > 2.4 && hub(p.id) : lens.centres.includes(p.id) || (v.zoom > 1.8 && hub(p.id))));

      // 2. a veil over all of it, then only the chosen card and its neighbours drawn again on top, bright
      if (dim.current > 0.01) {
        g.fillStyle = `rgba(${paper.veil},${0.58 * dim.current})`; g.fillRect(0, 0, w, h);
        LINKS.forEach(([a, b], i) => {
          if (!near.has(a) || !near.has(b)) return;
          const lit = a === focus || b === focus;
          edge(a, b, i, lit ? (light ? "rgba(224,128,26,0.95)" : "rgba(245,179,74,0.95)") : `rgba(${paper.edge},0.4)`, lit ? 2 : 1, lit);
        });
        const named = new Set([...near].sort((a, b) => linksOf(b).length - linksOf(a).length).slice(0, w > 600 ? 5 : 3));
        for (const p of dots) if (near.has(p.id)) node(p, p.id === focus || p.id === hover || named.has(p.id));
      }

      // each cluster is named in large soft serif type, with its card count beneath
      if (!open) for (const c of clusters) {
        if (off.includes(c.g)) continue;
        const small = w < 600, lit = !deck || deck === c.g, n = byDeck.get(c.g)!.length;
        if (small && !deck && v.zoom < 1.6 && n < 60) continue; // on a phone only the big decks are named until you zoom in
        const size = Math.round((9 + Math.sqrt(n) * 0.55) * Math.min(1.2, Math.sqrt(v.zoom)) * (small ? 0.72 : 1));
        g.globalAlpha = lit ? 0.92 : 0.25; g.textAlign = "center";
        g.font = `500 ${size}px Georgia, "Times New Roman", serif`; g.fillStyle = light ? GROUPS[c.g].ink : GROUPS[c.g].colour;
        const y = c.y - c.reach * c.k * 0.2;
        g.shadowColor = "rgba(0,0,0,0.9)"; g.shadowBlur = 12; g.fillText(GROUPS[c.g].label, c.x, y);
        g.shadowBlur = 0; g.globalAlpha = lit ? 0.6 : 0.2; g.font = `500 ${small ? 8 : 9}px sans-serif`; g.fillStyle = paper.ink; g.fillText(`${n} cards`, c.x, y + (small ? 10 : 12));
        g.globalAlpha = 1;
      }

      // the name and deck of whatever the pointer is over
      const over = hover && at.get(hover);
      if (over) {
        const f = byId.get(hover)!, text = `${f.name} · ${GROUPS[f.group].label}`;
        g.font = "600 11px sans-serif"; g.textAlign = "left";
        const wide = g.measureText(text).width + 20, x = Math.min(Math.max(over.x - wide / 2, 6), w - wide - 6), y = over.y + radius(hover, 1) + 12;
        g.fillStyle = "rgba(30,12,18,0.94)"; g.beginPath(); g.roundRect(x, y, wide, 24, 12); g.fill();
        g.fillStyle = "#fff9f0"; g.fillText(text, x + 10, y + 16);
      }
    };
    const tick = (time: number) => {
      if (!still && !fingers.size && !hover && !state.current.open) v.yaw += 0.0013;
      draw(time); frame = requestAnimationFrame(tick);
    };
    const zoomBy = (by: number) => { v.goal = Math.max(0.5, Math.min(3.5, v.goal * by)); v.zoom = v.goal; };
    const hit = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      let best = "", dist = e.pointerType === "touch" ? 24 : 14;
      for (const p of dots) { const d = Math.hypot(p.x - (e.clientX - r.left), p.y - (e.clientY - r.top)); if (d < dist) { best = p.id; dist = d; } }
      return best;
    };
    const gap = () => { const [a, b] = [...fingers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const down = (e: PointerEvent) => {
      if (!fingers.size) moved = 0;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); canvas.focus({ preventScroll: true });
      if (fingers.size === 2) { spread = gap(); moved = 99; }
    };
    const move = (e: PointerEvent) => {
      const last = fingers.get(e.pointerId);
      if (!last) { hover = hit(e); canvas.style.cursor = hover ? "pointer" : "grab"; return; }
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) { const next = gap(); if (spread) zoomBy(next / spread); spread = next; return; }
      v.yaw -= dx * 0.006; v.pitch = Math.max(-1.3, Math.min(1.3, v.pitch - dy * 0.006));
      moved += Math.abs(dx) + Math.abs(dy);
    };
    // a tap on empty space clears the chosen card, so the whole map comes back
    const up = (e: PointerEvent) => {
      if (!fingers.delete(e.pointerId) || fingers.size || moved >= 8) return;
      const id = hit(e), r = canvas.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (id) { openCard(id); return; }
      const { off, pick } = state.current;
      const hubHit = clusterAt.find((c) => !off.includes(c.g) && Math.hypot(c.x - px, c.y - py) < Math.max(34, c.reach * c.k));
      if (hubHit) pick(hubHit.g); else { pick(""); openCard(""); }
    };
    const cancel = (e: PointerEvent) => { fingers.delete(e.pointerId); hover = ""; };
    const leave = () => { hover = ""; };
    // the wheel zooms only after the map has been clicked, so scrolling the page never gets stuck
    const wheel = (e: WheelEvent) => { if (document.activeElement !== canvas && !e.ctrlKey) return; e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015)); };
    const events = [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", cancel], ["pointerleave", leave]] as const;
    for (const [name, fn] of events) canvas.addEventListener(name, fn);
    canvas.addEventListener("wheel", wheel, { passive: false });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      for (const [name, fn] of events) canvas.removeEventListener(name, fn);
      canvas.removeEventListener("wheel", wheel);
    };
  }, []);

  const zoom = (by: number) => { view.current.goal = Math.max(0.5, Math.min(3.5, view.current.goal * by)); };

  const shown = FIGURES.filter((f) => !off.includes(f.group)).length;
  const chip = "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors";
  const side = "grid size-11 place-items-center rounded-xl text-lg text-[#f4efe6] hover:bg-white/15";
  const [legend, setLegend] = useState(false);
  return (
    <div className="relative w-full overflow-hidden bg-[#04040a] text-[#f4efe6]" style={{ ["--ivory" as string]: "#f4efe6", ["--ink" as string]: "#0a0a12" }}>
      <canvas ref={ref} tabIndex={-1} role="img" aria-label="Knowledge graph of linked figures. The Deck page lists the same figures." className="block h-[calc(100dvh-2rem)] min-h-[720px] w-full touch-none outline-none" />
      <div className="pointer-events-none absolute inset-x-0 top-3 flex flex-col items-center gap-2 px-3">
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-3xl border border-white/15 bg-black/55 p-1 backdrop-blur" role="group" aria-label="View">
          {LENSES.map((l) => <button key={l.id} type="button" aria-pressed={l.id === lens.id} onClick={() => { setLens(l); setDeck(""); openCard(""); }} className={`${chip} ${l.id === lens.id ? "bg-[#f4efe6] text-[#14110d]" : "text-[#f4efe6]/80 hover:bg-white/10"}`}>{l.label}</button>)}
          <button type="button" aria-expanded={legend} onClick={() => setLegend(!legend)} className={`${chip} ml-1 border border-white/25 text-[#f4efe6]`}>Decks &amp; colours</button>
        </div>
        <p className="pointer-events-none text-xs text-[#f4efe6]/60" aria-live="polite">{shown.toLocaleString("en-US")} cards · {Object.keys(GROUPS).length} decks · {CONNECTIONS.toLocaleString("en-US")} connections{lens.id === "all" ? "" : ` · ${lens.note}`}</p>
        {lens.id === "all" && <p className="pointer-events-none max-w-md text-center text-[11px] text-[#f4efe6]/50">Every card at once, in 3D. Each deck is a galaxy; each character a star; each relationship a faint line. Best for wandering.</p>}
        {legend && <section aria-label="Decks" className="pointer-events-auto max-h-[52vh] w-[min(22rem,92vw)] overflow-y-auto rounded-2xl border border-white/15 bg-black/80 p-3 backdrop-blur">
          <div className="flex gap-3 px-1 pb-1 text-xs text-[#f4efe6]/70">
            <button type="button" onClick={() => setOff([])} className="underline">Show all</button>
            <button type="button" onClick={() => setOff(Object.keys(GROUPS) as Group[])} className="underline">Hide all</button>
            <span className="ml-auto">Tap a deck to fly in</span>
          </div>
          <ul>
            {(Object.keys(GROUPS) as Group[]).map((key) => {
              const on = !off.includes(key);
              return <li key={key} className={`flex items-center rounded-xl ${deck === key ? "bg-white/10" : "hover:bg-white/5"}`}>
                <button type="button" aria-pressed={deck === key} onClick={() => { setOff((o) => o.filter((x) => x !== key)); pick(key); openCard(""); }} className={`flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-1.5 text-left text-sm ${on ? "" : "opacity-40"}`}>
                  <span aria-hidden="true" className="size-3 shrink-0 rounded-full" style={{ background: GROUPS[key].colour, boxShadow: `0 0 8px ${GROUPS[key].colour}` }} />
                  <span className="flex-1">{GROUPS[key].label}</span><span className="tabular-nums opacity-60">{FIGURES.filter((f) => f.group === key).length}</span></button>
                <button type="button" aria-pressed={!on} aria-label={`${on ? "Hide" : "Show"} ${GROUPS[key].label}`} onClick={() => setOff(on ? [...off, key] : off.filter((x) => x !== key))} className="px-2 py-1.5 text-xs opacity-60 hover:opacity-100">{on ? "Hide" : "Show"}</button>
              </li>;
            })}
          </ul>
        </section>}
      </div>
      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 flex-col rounded-2xl border border-white/15 bg-black/55 p-1 backdrop-blur max-sm:top-auto max-sm:bottom-3 max-sm:translate-y-0">
        <button type="button" onClick={() => zoom(1.3)} className={side} aria-label="Zoom in">+</button>
        <button type="button" onClick={() => zoom(1 / 1.3)} className={side} aria-label="Zoom out">−</button>
        <button type="button" onClick={() => { Object.assign(view.current, { yaw: 0.4, pitch: 0.3, goal: 1 }); setDeck(""); openCard(""); }} className={side} aria-label={open || deck ? "Show everything" : "Reset view"} title={open || deck ? "Show everything" : "Reset view"}>⟲</button>
      </div>
      <input list="library-names" placeholder="Find a name…" aria-label="Find on the map" className="absolute left-3 top-3 hidden w-44 !rounded-full !border-white/20 !bg-black/55 px-4 py-2 text-sm !text-[#f4efe6] placeholder:text-[#f4efe6]/50 backdrop-blur xl:block"
        onChange={(e) => { const found = FIGURES.find((f) => f.name.toLowerCase() === e.target.value.trim().toLowerCase()); if (found) { setOff((o) => o.filter((x) => x !== found.group)); openCard(found.id); e.target.value = ""; e.target.blur(); } }} />
      <datalist id="library-names">{FIGURES.map((f) => <option key={f.id} value={f.name} />)}</datalist>
      {!open && <div className="absolute bottom-3 left-3 max-w-[calc(100%-5.5rem)] rounded-xl border border-white/15 bg-black/60 px-2.5 py-1.5 backdrop-blur">
        <p className="font-serif text-xs italic text-[#f4efe6]/70">Not sure where to begin? Try one:</p>
        <ul className="mt-1 flex flex-nowrap gap-1 max-sm:[&>li:nth-child(n+5)]:hidden max-[359px]:[&>li:nth-child(n+4)]:hidden">
          {STARTERS.map((id) => <li key={id} className="shrink-0"><button type="button" onClick={() => openCard(id)} className="flex items-center gap-1 whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-2 py-0.5 text-[0.7rem] hover:bg-white/15"><span aria-hidden="true" className="size-1.5 rounded-full" style={{ background: GROUPS[byId.get(id)!.group].colour }} />{byId.get(id)!.name}</button></li>)}
        </ul>
      </div>}
      {!open && <p className="pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-center text-xs text-[#f4efe6]/45 lg:block">Drag to look around · scroll or pinch to zoom · tap a cluster to fly in · tap a star to open it</p>}
      {open && <aside aria-labelledby="card-name" className="dl-panel absolute inset-x-2 bottom-14 max-h-[48%] overflow-y-auto overscroll-contain p-4 text-ivory min-[720px]:inset-x-auto min-[720px]:bottom-3 min-[720px]:right-20 min-[720px]:top-16 min-[720px]:max-h-none min-[720px]:w-80"><Panel key={open.id} f={open} /></aside>}
    </div>
  );
}

/** Asks about links met on the journey; the wrong answers are other figures from the same trail. */
function Quiz({ steps }: { steps: string[] }) {
  const questions = useMemo(() => steps.slice(0, 4).map((id, i) => {
    const wrong = [1, 2].map((n) => steps[(i + n) % steps.length]);
    const options = [id, ...wrong];
    options.splice(0, 0, ...options.splice(i % 3));
    return { answer: id, clue: byId.get(id)!.about, options };
  }), [steps]);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const score = questions.filter((q, i) => picked[i] === q.answer).length;
  return (
    <div className="mt-6">
      <h3 className="font-serif text-2xl text-ivory">Quiz: who is it?</h3>
      {questions.map((q, i) => (
        <fieldset key={q.answer} className="mt-4">
          <legend className="text-ivory/85">{q.clue}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {q.options.map((o) => <button key={o} type="button" disabled={i in picked} aria-pressed={picked[i] === o} onClick={() => setPicked({ ...picked, [i]: o })}
              className={`btn !px-4 !py-2 text-sm ${i in picked && o === q.answer ? "btn-saffron" : "btn-glass"} ${picked[i] === o && o !== q.answer ? "line-through opacity-60" : ""}`}>{byId.get(o)!.name}</button>)}
          </div>
        </fieldset>))}
      <p role="status" className="mt-4 text-ivory">{Object.keys(picked).length === questions.length ? `You scored ${score} of ${questions.length}.` : ""}</p>
    </div>
  );
}

function Stop({ f, prev }: { f: Figure; prev: Figure | null }) {
  const info = useInfo(f.id), story = STORIES[f.id] ?? info?.text;
  const bridge = prev ? findPath(prev.id, f.id) : null;
  const sections = sectionsOf(f.id).slice(0, 4);
  const pic = useRef<HTMLDivElement>(null);
  // each stop puts its picture on the page background, the way pointing at a card does
  useEffect(() => { pic.current?.dispatchEvent(new FocusEvent("focusin", { bubbles: true })); }, []);
  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,15rem)_1fr]" aria-live="polite">
      <div ref={pic} data-billboard={IMAGES[f.id]} data-title={f.name}>
        <Picture f={f} className="aspect-[4/5] w-full rounded-2xl border border-ivory/25" />
        {info?.credit && <p className="mt-1 text-[11px] text-ivory/55">Picture: {info.credit.by}, {info.credit.licence}</p>}
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: GROUPS[f.group].ink }}>{GROUPS[f.group].label}</p>
        {f.deva && <p className="mt-2 font-serif text-3xl" lang="sa">{f.deva}</p>}
        <h3 className="font-serif text-3xl">{f.name}</h3>
        <p className="mt-3 text-lg leading-snug">{f.about}</p>
        {story && <><h4 className="mt-4 font-serif text-lg">History and story</h4><p className="mt-1 text-ivory/80">{story}</p></>}
        {bridge && bridge.length > 1 && <div className="mt-4 rounded-xl border border-gold/50 bg-ivory/5 p-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-vermilion" style={{ color: "#ffd08a" }}>From {prev!.name} to {f.name}</p>
          <ul className="mt-1 text-sm">{bridge.slice(1).map((b, i) => <li key={i}>{b.text}</li>)}</ul>
        </div>}
        {sections.length > 0 && <div className="mt-4">
          <h4 className="font-serif text-lg">Main connections</h4>
          <ul className="mt-1 grid gap-1 text-sm sm:grid-cols-2">{sections.map(({ title, others }) => <li key={title}><span className="font-semibold">{title}:</span> {others.slice(0, 3).map((o, i) => <span key={o.id}>{i ? ", " : ""}<button type="button" onClick={() => openCard(o.id)} className="underline decoration-dotted">{byId.get(o.id)!.name}</button></span>)}{others.length > 3 ? ` and ${others.length - 3} more` : ""}</li>)}</ul>
        </div>}
        <TextsToRead f={f} />
        <p className="mt-4 text-sm text-ivory/60">Read: {f.source}</p>
      </div>
    </div>
  );
}

function Journeys() {
  const [journey, setJourney] = useState<(typeof JOURNEYS)[number] | null>(null);
  const [step, setStep] = useState(0);
  if (!journey) return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {JOURNEYS.map((j, n) => {
        const stops = j.steps.map((id) => byId.get(id)).filter(Boolean) as Figure[];
        return <li key={j.id}><button type="button" onClick={() => { setJourney({ ...j, steps: stops.map((x) => x.id) }); setStep(0); }} data-billboard={stops.map((x) => IMAGES[x.id]).find(Boolean)} data-title={j.title} className="glass flex h-full w-full flex-col p-5 text-left">
          <span className="text-xs font-semibold uppercase tracking-widest text-ivory/55">Journey {n + 1} · {stops.length} stops</span>
          <span className="mt-1 block font-serif text-2xl">{j.title}</span>
          <span className="mt-2 line-clamp-4 block text-sm text-ivory/75">{j.text}</span>
          <span className="mt-4 flex -space-x-2">{stops.slice(0, 6).map((x) => <Picture key={x.id} f={x} className="size-10 rounded-full border-2 border-[#140a0e]" />)}</span>
          <span className="mt-3 block text-sm font-semibold" style={{ color: "#ffd08a" }}>Begin the journey →</span></button></li>;
      })}
    </ul>
  );
  const f = step < journey.steps.length ? byId.get(journey.steps[step])! : null;
  const prev = step > 0 ? byId.get(journey.steps[step - 1])! : null;
  return (
    <div className="glass p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="eyebrow">{journey.title}{f ? ` · stop ${step + 1} of ${journey.steps.length}` : " · quiz"}</p>
        <button type="button" onClick={() => setJourney(null)} className="text-sm underline">All journeys</button>
      </div>
      <p className="mt-2 max-w-2xl text-sm text-ivory/70">{journey.text}</p>
      <ol className="mt-4 flex gap-2 overflow-x-auto pb-2" aria-label="Stops">
        {journey.steps.map((id, i) => <li key={id}><button type="button" data-billboard={IMAGES[id]} data-title={byId.get(id)!.name} aria-current={i === step ? "step" : undefined} onClick={() => setStep(i)} className={`flex w-16 flex-col items-center gap-1 rounded-xl border-[1.5px] p-1 text-[11px] ${i === step ? "border-gold bg-ivory/10" : "border-ivory/25"}`}>
          <Picture f={byId.get(id)!} className="size-10 rounded-full" /><span className="w-full truncate text-center">{byId.get(id)!.name}</span></button></li>)}
      </ol>
      <div className="mt-5">{f ? <Stop key={f.id} f={f} prev={prev} /> : <Quiz key={journey.id} steps={journey.steps} />}</div>
      <div className="mt-6 flex flex-wrap gap-3">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="btn btn-glass">Back</button>}
        {f && <button type="button" onClick={() => setStep(step + 1)} className="btn btn-saffron">{step + 1 === journey.steps.length ? "Take the quiz" : "Next stop"}</button>}
        {f && <button type="button" onClick={() => openCard(f.id)} className="btn btn-glass">Open full card</button>}
      </div>
    </div>
  );
}

const PAIRS: [string, string][] = [["hanuman", "bhima"], ["krishna", "durga"], ["rama", "arjuna"], ["shiva", "vishnu"], ["ganesha", "kartikeya"], ["sita", "draupadi"]];

/** One stop on the chain: picture, what the card says, the Wikipedia introduction when loaded, and how it joins the previous stop. */
function ChainStop({ f, n, how, last }: { f: Figure; n: number; how?: string; last: boolean }) {
  const info = useInfo(f.id), ink = GROUPS[f.group].ink;
  const out = "underline decoration-gold/60 underline-offset-4";
  return (
    <li className="relative pl-12">
      <span aria-hidden="true" className="absolute left-0 top-0 grid size-9 place-items-center rounded-full border-2 bg-ink font-serif text-sm text-ivory" style={{ borderColor: ink }}>{n}</span>
      {!last && <span aria-hidden="true" className="absolute left-[17px] top-10 bottom-[-1.5rem] w-0.5" style={{ background: `${ink}66` }} />}
      {how && <p className="mb-2 rounded-lg bg-ivory/5 px-3 py-2 text-sm italic text-ivory/80">{how}</p>}
      <div className="glass flex gap-4 p-3" style={{ borderLeft: `4px solid ${ink}` }}>
        <Picture f={f} className="size-24 shrink-0 rounded-lg sm:size-28" />
        <div className="min-w-0">
          <button type="button" onClick={() => openCard(f.id)} className="text-left font-serif text-xl text-ivory hover:underline">{f.name}</button>
          {f.deva && <span className="ml-2 font-serif text-ivory/70" lang="hi">{f.deva}</span>}
          <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: ink }}>{GROUPS[f.group].label} · {linksOf(f.id).length} connections</p>
          <p className="mt-1 text-sm text-ivory/85">{f.about}</p>
          {info?.text && <p className="mt-2 line-clamp-4 text-sm text-ivory/70">{info.text}</p>}
          <p className="mt-2 text-xs text-ivory/60">
            {f.source !== "Wikipedia" && <>Source: {f.source}. </>}
            {info && <a className={out} target="_blank" rel="noopener noreferrer" href={`https://en.wikipedia.org/wiki/${encodeURIComponent(info.title.replace(/ /g, "_"))}`}>Wikipedia: {info.title}</a>}
            {info?.credit && <> · Picture: {info.credit.by}, {info.credit.licence}, <a className={out} target="_blank" rel="noopener noreferrer" href={info.credit.page}>file page</a></>}
          </p>
        </div>
      </div>
    </li>
  );
}

function Connect() {
  const [from, setFrom] = useState("hanuman");
  const [to, setTo] = useState("bhima");
  const path = from === to ? null : findPath(from, to);
  const sorted = [...FIGURES].sort((a, b) => a.name.localeCompare(b.name));
  const A = byId.get(from)!, B = byId.get(to)!;
  const na = new Set(linksOf(from).map((l) => l.other)), shared = from === to ? [] : [...new Set(linksOf(to).map((l) => l.other))].filter((id) => na.has(id) && id !== from && id !== to);
  const pick = (label: string, value: string, set: (v: string) => void) => (
    <label className="text-sm text-ivory/70">{label}
      <select value={value} onChange={(e) => set(e.target.value)} className="mt-1 block rounded-full border border-ivory/25 bg-ink px-4 py-3 text-base text-ivory">
        {sorted.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
    </label>
  );
  const origins = new Set(path ? path.flatMap((s, i) => { const prev = i ? path[i - 1].id : from; return RELATIONS.filter((r) => (r.from === prev && r.to === s.id) || (r.to === prev && r.from === s.id)).map((r) => r.origin); }) : []);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="glass p-5 sm:p-6">
        <div className="flex flex-wrap items-end gap-3">
          {pick("From", from, setFrom)}{pick("To", to, setTo)}
          <button type="button" onClick={() => { setFrom(to); setTo(from); }} className="btn btn-glass">Swap</button>
        </div>
        <p className="mt-4 text-sm text-ivory/60">Or try:</p>
        <ul className="mt-1 flex flex-wrap gap-2">
          {PAIRS.filter(([a, b]) => byId.has(a) && byId.has(b)).map(([a, b]) => <li key={a + b}><button type="button" onClick={() => { setFrom(a); setTo(b); }} className="btn btn-glass !px-3.5 !py-1.5 text-sm">{byId.get(a)!.name} → {byId.get(b)!.name}</button></li>)}
        </ul>
      </div>
      <div aria-live="polite" className="mt-6">
        {from === to ? <p className="text-ivory/70">Choose two different names.</p>
          : !path ? <p className="text-ivory/70">No link found yet between {A.name} and {B.name}.</p>
          : (<>
            <h2 className="font-serif text-2xl text-ivory">{A.name} and {B.name} are {path.length === 1 ? "directly linked" : `${path.length} steps apart`}</h2>
            <p className="mt-1 text-sm text-ivory/65">{path.length === 1 ? "One recorded link joins them." : `The shortest chain passes through ${path.length - 1} other ${path.length === 2 ? "card" : "cards"}.`} {A.name} is in {GROUPS[A.group].label}{A.group === B.group ? ", the same deck as " : " and "}{B.name}{A.group === B.group ? "." : ` in ${GROUPS[B.group].label}.`}</p>
            <ol className="mt-6 space-y-6">
              <ChainStop f={A} n={1} last={false} />
              {path.map((s, i) => <ChainStop key={s.id} f={byId.get(s.id)!} n={i + 2} how={s.text} last={i === path.length - 1} />)}
            </ol>
            {shared.length > 0 && (<section className="mt-8"><h3 className="font-serif text-lg text-ivory">Cards linked to both ({shared.length})</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5">{shared.slice(0, 24).map((id) => <li key={id}><Chip id={id} /></li>)}</ul></section>)}
            <section className="mt-8 text-sm text-ivory/70"><h3 className="font-serif text-lg text-ivory">About this chain</h3>
              <p className="mt-1">Each link above is one recorded relationship between two cards, found by breadth-first search, so it is a shortest chain and not the only one. Links come from {[...origins].length ? [...origins].map((o) => o === "library" ? "the library’s own writing" : o).join(", ") : "the library"}; the passages are summaries and traditions differ. Picture credits and Wikipedia links are under each card. Open a card for its full list of connections.</p></section>
          </>)}
      </div>
    </div>
  );
}

/** Every connection under its heading: Father, Consorts, Vahana, Slew and so on. */
function Sections({ f }: { f: Figure }) {
  const sections = sectionsOf(f.id);
  if (!sections.length) return <p className="mt-3 text-sm text-ivory/60">No connections recorded for this card yet.</p>;
  return (
    <dl className="mt-2">
      {sections.map(({ title, others }) => (
        <div key={title} className="mt-3">
          <dt className="text-xs font-semibold uppercase tracking-widest text-gold">{title}</dt>
          {others.map(({ id, how }) => (
            <dd key={id} className="mt-2">
              <button type="button" onClick={() => openCard(id)} className="flex w-full gap-3 rounded-xl border border-ivory/20 p-2.5 text-left hover:border-gold" style={{ borderLeft: `4px solid ${GROUPS[byId.get(id)!.group].ink}` }}>
                <Picture f={byId.get(id)!} className="size-14 shrink-0 rounded-lg" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ivory">{byId.get(id)!.name} <span className="text-xs font-normal text-ivory/55">· {GROUPS[byId.get(id)!.group].label}</span></span>
                  <span className="line-clamp-2 block text-xs text-ivory/65">{byId.get(id)!.about}</span>
                  <span className="mt-1 block text-sm text-ivory/80"><span className="font-semibold">How:</span> {how}</span>
                </span>
              </button>
            </dd>))}
        </div>))}
    </dl>
  );
}

function Chip({ id }: { id: string }) {
  return <button type="button" data-chip onClick={() => openCard(id)} onPointerEnter={() => warm(id)} className="flex items-center gap-1.5 rounded-full border border-ivory/20 px-3 py-1.5 text-xs text-ivory/90 hover:border-gold">
    <span aria-hidden="true" className="size-2 rounded-full" style={{ background: GROUPS[byId.get(id)!.group].ink }} />{byId.get(id)!.name}</button>;
}

function Connections({ f }: { f: Figure }) {
  const direct = linksOf(f.id), near = new Set(direct.map((l) => l.other));
  const further = [...new Set(direct.flatMap((l) => linksOf(l.other).map((x) => x.other)))].filter((id) => id !== f.id && !near.has(id));
  const between = LINKS.filter(([a, b]) => near.has(a) && near.has(b));
  return (<>
    <h3 className="mt-5 font-serif text-lg text-ivory">Connections ({direct.length})</h3>
    <Sections f={f} />
    {between.length > 0 && (<>
      <h3 className="mt-5 font-serif text-lg text-ivory">How they connect to each other ({between.length})</h3>
      <ul className="mt-2 space-y-1.5">{between.slice(0, 20).map(([a, b, text]) => <li key={`${a} ${b} ${text}`}><button type="button" onClick={() => openCard(a)} className="text-left text-sm text-ivory/75 underline decoration-gold/40 underline-offset-4 hover:text-ivory">{text}</button></li>)}</ul>
    </>)}
    {further.length > 0 && (<>
      <h3 className="mt-5 font-serif text-lg text-ivory">Connected to other cards ({further.length})</h3>
      <ul className="mt-2 flex flex-wrap gap-1.5">{further.slice(0, 24).map((id) => <li key={id}><Chip id={id} /></li>)}</ul>
    </>)}
  </>);
}

function Sources({ f }: { f: Figure }) {
  const info = useInfo(f.id);
  const fromData = RELATIONS.some((r) => r.origin === "Wikidata" && (r.from === f.id || r.to === f.id));
  const out = "underline decoration-gold/60 underline-offset-4";
  return (<>
    <h3 className="mt-5 font-serif text-lg text-ivory">Sources</h3>
    <ul className="mt-1 space-y-1 text-sm text-ivory/75">
      {f.source !== "Wikipedia" && <li>Scripture and tradition: {f.source}</li>}
      {info && <li><a className={out} target="_blank" rel="noopener noreferrer" href={`https://en.wikipedia.org/wiki/${encodeURIComponent(info.title.replace(/ /g, "_"))}`}>Wikipedia: {info.title}</a> (CC BY-SA 4.0)</li>}
      {fromData && <li><a className={out} target="_blank" rel="noopener noreferrer" href="https://www.wikidata.org/">Wikidata</a>: some family and teacher links (CC0)</li>}
      <li><a className={out} target="_blank" rel="noopener noreferrer" href={`https://en.wikipedia.org/w/index.php?search=${encodeURIComponent(`${f.name} Hinduism`)}`}>Search Wikipedia for {f.name}</a></li>
    </ul>
  </>);
}

const SHOW_IN_UNIVERSE = "ss-library-universe";

function InUniverse({ f }: { f: Figure }) {
  const here = usePathname() === "/library";
  const style = "btn btn-glass !px-3.5 !py-2 text-xs";
  return here
    ? <button type="button" onClick={() => { openCard(f.id); window.dispatchEvent(new Event(SHOW_IN_UNIVERSE)); }} className={style}>See it in the universe</button>
    : <Link href={`/library#${f.id}`} className={style}>See it in the universe</Link>;
}

function Share({ f }: { f: Figure }) {
  const [note, setNote] = useState("");
  async function share() {
    const url = `${location.origin}/library/deck#${f.id}`;
    try {
      if (navigator.share) await navigator.share({ title: `${f.name} · Divine Library`, url });
      else { await navigator.clipboard.writeText(url); setNote("Link copied ✓"); }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote(url); // copying is blocked: show the link to copy by hand
    }
  }
  return (<>
    <button type="button" onClick={share} className="btn btn-glass !px-3.5 !py-2 text-xs">Share card</button>
    <span role="status" className="w-full break-all text-xs text-ivory/70">{note}</span>
  </>);
}

function Actions({ f, onRead, onConnections, showing, page }: { f: Figure; onRead?: () => void; onConnections?: () => void; showing?: boolean; page?: boolean }) {
  const saved = useSaved(), has = saved.includes(f.id), small = "btn !px-3.5 !py-2 text-xs";
  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      <button type="button" aria-pressed={has} onClick={() => setSaved(has ? saved.filter((id) => id !== f.id) : [...saved, f.id])} className={`${small} btn-saffron`}>{has ? "Added ✓" : "Add card"}</button>
      {onRead && <button type="button" onClick={onRead} className={`${small} btn-glass`}>Open full page</button>}
      {onConnections && <button type="button" aria-pressed={showing} onClick={onConnections} className={`${small} btn-glass`}>{showing ? "About" : "Connections"}</button>}
      <InUniverse f={f} />
      <Share f={f} />
      {!page && <button type="button" onClick={() => openCard("")} className={`${small} btn-glass`}>Clear</button>}
    </div>
  );
}

function Heading({ f, id }: { f: Figure; id: string }) {
  return (<>
    <p className="eyebrow" style={{ color: GROUPS[f.group].ink }}>{GROUPS[f.group].label}</p>
    {f.deva && <p className="mt-2 font-serif text-3xl text-ivory" lang="hi">{f.deva}</p>}
    <h2 id={id} className="mt-1 font-serif text-2xl text-ivory">{f.name}</h2>
  </>);
}

/** The whole card, for reading. */

/** The short card beside the map. */
function Panel({ f }: { f: Figure }) {
  const [view, setView] = useState<"about" | "connections">("about");
  useEffect(() => {
    const back = () => setView("about");
    window.addEventListener(SHOW_IN_UNIVERSE, back);
    return () => window.removeEventListener(SHOW_IN_UNIVERSE, back);
  }, []);
  return (<>
    <Heading f={f} id="card-name" />
    {IMAGES[f.id] && view === "about" && <Picture f={f} className="mt-2 h-40 w-full rounded-xl" />}
    <Actions f={f} showing={view === "connections"} onRead={() => goCard(f.id)} onConnections={() => setView(view === "connections" ? "about" : "connections")} />
    {view === "connections" ? <Connections f={f} /> : (<>
      <p className="mt-3 text-sm text-ivory/85">{f.about}</p>
      {STORIES[f.id] && <p className="mt-2 line-clamp-4 text-sm text-ivory/65">{STORIES[f.id]}</p>}
      <TextsToRead f={f} />
      <Sections f={f} />
      <Sources f={f} />
    </>)}
  </>);
}


function Today({ daily }: { daily: CardOfDay }) {
  const f = byId.get(daily.id)!;
  return (
    <section aria-labelledby="cotd" className="mt-12 border-t border-ivory/20 pt-8">
      <p className="eyebrow mb-2">Card of the day</p>
      <div className="grid items-start gap-6 sm:grid-cols-[14rem_1fr]">
        <Card f={f} />
        <div className="max-w-xl">
          <h2 id="cotd" className="font-serif text-2xl text-ivory">{f.name} is today’s card</h2>
          <p className="mt-1 text-sm text-ivory/60">{daily.line}</p>
          <ul className="mt-4 space-y-2">
            {daily.reasons.map((r) => <li key={r.title} className="text-sm text-ivory/85"><strong className="font-semibold">{r.title}.</strong> {r.detail}</li>)}
          </ul>
          <p className="mt-4 text-xs text-ivory/55">Chosen from the same signals as the puja suggestions on the Auspicious days page: festival, tithi, nakshatra, lunar month and weekday. These are traditional associations, and customs differ by region and family. The card changes at midnight, India time.</p>
        </div>
      </div>
    </section>
  );
}

function Mine({ daily }: { daily: CardOfDay }) {
  const saved = useSaved();
  if (!saved.length) return <div><p className="text-ivory/70">No cards added yet. Open any card and press “Add card”. They stay in this browser.</p><Today daily={daily} /></div>;
  return (
    <div>
      <button type="button" onClick={() => setSaved([])} className="btn btn-glass !px-4 !py-2 text-sm">Clear all</button>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{saved.map((id, i) => <li key={id}><Reveal delay={(i % 5) * 70}><Card f={byId.get(id)!} /></Reveal></li>)}</ul>
      <Today daily={daily} />
    </div>
  );
}

export function Library({ daily }: { daily: CardOfDay }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Universe");
  useEffect(() => {
    const show = () => { setTab("Universe"); requestAnimationFrame(() => document.getElementById("explore")?.scrollIntoView({ block: "start" })); };
    window.addEventListener(SHOW_IN_UNIVERSE, show);
    const arrived = byId.has(location.hash.slice(1)) ? setTimeout(show, 100) : undefined; // came from a card's link
    return () => { window.removeEventListener(SHOW_IN_UNIVERSE, show); clearTimeout(arrived); };
  }, []);
  const open = byId.get(useSyncExternalStore(subscribe, () => location.hash.slice(1), () => ""));
  return (
    <>
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <section aria-labelledby="begin" className={`mb-8 ${tab === "Universe" ? "hidden" : ""}`}>
        <h2 id="begin" className="font-serif text-2xl text-ivory">Not sure where to begin? Try one:</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {STARTERS.map((id) => <li key={id}><button type="button" onClick={() => { openCard(id); document.getElementById("explore")?.scrollIntoView({ block: "start" }); }} className="btn btn-glass !px-4 !py-2 text-sm"><span className="size-2.5 rounded-full" style={{ background: GROUPS[byId.get(id)!.group].ink }} />{byId.get(id)!.name}</button></li>)}
        </ul>
      </section>
      <div id="explore" className="dl-tabs dl-tabs-one mb-6 scroll-mt-40" role="group" aria-label="Ways to explore">
        {TABS.map((t) => <button key={t} type="button" aria-pressed={t === tab} onClick={() => { setTab(t); openCard(""); }} className="dl-tab">{t}</button>)}
        <Link href="/library/deck" className="dl-tab">The Deck →</Link>
        <Link href="/library/ages" className="dl-tab">Vision of the Ages →</Link>
        <Link href="/library/treasure" className="dl-tab">Treasure →</Link>
        <Link href="/library/sacred-echoes" className="dl-tab">Sacred Echoes →</Link>
        <Link href="/library/conscious-mind" className="dl-tab">Conscious Mind →</Link>
        <Link href="/library/astrology" className="dl-tab">Astrology →</Link>
        <Link href="/library/3d-vr" prefetch={false} className="dl-tab">3D &amp; VR →</Link>
      </div>
    </div>
    {tab === "Universe" && <Universe open={open} />}
    <div className={`mx-auto max-w-7xl px-4 sm:px-6 ${tab === "Universe" ? "" : "pb-20"}`}>
      {tab === "Journeys" ? <Journeys /> : tab === "My cards" ? <Mine daily={daily} /> : tab === "Connect two" ? <Connect /> : null}
          </div>
    </>
  );
}

function DeckGrid() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group | "">("");
  const [limit, setLimit] = useState(48);
  const q = query.trim().toLowerCase();
  const found = FIGURES.filter((f) => (!group || f.group === group) && (!q || `${f.name} ${f.deva} ${f.about}`.toLowerCase().includes(q)));
  const decks: [Group | "", string, number][] = [["", "All", FIGURES.length], ...(Object.keys(GROUPS) as Group[]).map((k): [Group, string, number] => [k, GROUPS[k].label, FIGURES.filter((f) => f.group === k).length])];
  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Deck">
        {decks.map(([key, label, count]) => <button key={label} type="button" aria-pressed={key === group} onClick={() => { setGroup(key); setLimit(48); }} className={`btn !px-4 !py-2 text-sm ${key === group ? "btn-saffron" : "btn-glass"}`}>
          {key && <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: GROUPS[key].ink }} />}{label} · {count}</button>)}
      </div>
      <input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLimit(48); }} placeholder="Search by name" aria-label="Search the deck" className="mt-5 w-full max-w-xl px-5 py-3 placeholder:opacity-50" />
      <p role="status" className="mt-3 text-sm text-ivory/60">{found.length} cards</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{found.slice(0, limit).map((f, i) => <li key={f.id}><Reveal delay={(i % 5) * 70}><Card f={f} /></Reveal></li>)}</ul>
      {found.length > limit && <button type="button" onClick={() => setLimit(limit + 48)} className="btn btn-glass mt-5">Show more ({found.length - limit} left)</button>}
      <p className="mt-10 max-w-2xl text-sm text-ivory/60">Text and pictures marked Wikipedia or Wikimedia Commons belong to their authors and are shown under the licences named on each card. Please check anything important against the scriptures or with a learned teacher.</p>
    </div>
  );
}


/** The Deck as a music player: a small screen shows one card, and a click wheel (drag round it, scroll, or use the arrow keys) moves through the cards. */
export function Deck() {
  const [grid, setGrid] = useState(false);
  const [group, setGroup] = useState<Group | "">("");
  const [idx, setIdx] = useState(0);
  const [menu, setMenu] = useState(false);
  const [mi, setMi] = useState(0);
  const [spin, setSpin] = useState(0);
  const list = useMemo(() => FIGURES.filter((f) => !group || f.group === group), [group]);
  const decks = useMemo<[Group | "", string, number][]>(() => [["", "All cards", FIGURES.length], ...(Object.keys(GROUPS) as Group[]).map((k): [Group, string, number] => [k, GROUPS[k].label, FIGURES.filter((f) => f.group === k).length])], []);
  const st = useRef({ menu, n: list.length, m: decks.length });
  useEffect(() => { st.current = { menu, n: list.length, m: decks.length }; });
  const step = useCallback((d: number) => {
    const { menu: inMenu, n, m } = st.current;
    setSpin((a) => a + d * 24);
    if (inMenu) setMi((i) => Math.min(m - 1, Math.max(0, i + d)));
    else setIdx((i) => (i + d + n * 100) % n);
    try { navigator.vibrate?.(4); } catch { /* not supported */ }
  }, []);
  const wheel = useRef<HTMLDivElement>(null);
  const drag = useRef<{ last: number; acc: number } | null>(null);
  const hover = useRef<{ last: number; acc: number } | null>(null);
  const angle = (e: React.PointerEvent) => { const r = wheel.current!.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  useEffect(() => {
    const el = wheel.current; if (!el) return;
    let acc = 0;
    const on = (e: WheelEvent) => { e.preventDefault(); acc += e.deltaY; while (Math.abs(acc) >= 40) { step(acc > 0 ? 1 : -1); acc -= Math.sign(acc) * 40; } };
    el.addEventListener("wheel", on, { passive: false });
    return () => el.removeEventListener("wheel", on);
  }, [step]);
  const choose = () => {
    if (menu) { setGroup(decks[mi][0]); setIdx(0); setMenu(false); return; }
    if (list[idx]) openCard(list[idx].id);
  };
  const shuffle = () => { setMenu(false); setIdx(Math.floor(Math.random() * list.length)); setSpin((a) => a + 360); };
  const toMenu = () => { setMenu((m) => { if (!m) setMi(Math.max(0, decks.findIndex((d) => d[0] === group))); return !m; }); };
  const f = list[idx];
  const label = "font-semibold tracking-wide text-[#6b6b70]";
  if (grid) return (<><div className="mx-auto max-w-7xl px-4 sm:px-6"><button type="button" onClick={() => setGrid(false)} className="btn btn-glass mb-4 !px-4 !py-2 text-sm">Back to the player</button></div><DeckGrid /></>);
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center px-4 pb-20 sm:px-6">
      <div className="w-full max-w-[22rem] rounded-[2.2rem] border border-white/60 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_2px_3px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(0,0,0,0.18)]" style={{ background: "linear-gradient(160deg,#f3f3f5 0%,#d4d5da 55%,#bfc0c7 100%)" }}>
        <div className="overflow-hidden rounded-xl border-[3px] border-[#8b8c93] bg-[#0d1117] shadow-[inset_0_0_14px_rgba(0,0,0,0.9)]" aria-live="polite">
          <div className="flex items-center justify-between border-b border-white/15 bg-gradient-to-b from-[#3a4358] to-[#1c2231] px-3 py-1 text-[11px] font-semibold text-white">
            <span className="truncate">{menu ? "Decks" : group ? GROUPS[group].label : "All cards"}</span>
            <span aria-hidden="true">{menu ? `${mi + 1}/${decks.length}` : `${idx + 1}/${list.length}`}</span>
          </div>
          {menu ? (
            <ul className="h-[15.5rem] overflow-hidden py-1 text-sm" role="listbox" aria-label="Decks">
              {decks.map(([key, name, n], i) => Math.abs(i - mi) <= 6 && (
                <li key={name} role="option" aria-selected={i === mi} className={`flex items-center gap-2 px-3 py-[5px] ${i === mi ? "bg-[#2f6fd6] text-white" : "text-white/85"}`} style={{ order: i }}>
                  {key && <span aria-hidden="true" className="size-2 rounded-full" style={{ background: GROUPS[key].colour }} />}<span className="truncate">{name}</span><span className="ml-auto text-xs opacity-70">{n}</span>
                </li>
              ))}
            </ul>
          ) : f ? (
            <div key={f.id} className="h-[15.5rem] p-3 text-white">
              <div className="flex gap-3">
                <Picture f={f} className="size-24 shrink-0 rounded-lg" />
                <div className="min-w-0">
                  <p className="font-serif text-xl font-semibold leading-tight">{f.name}</p>
                  {f.deva && <p lang="hi" className="mt-0.5 text-sm text-white/70">{f.deva}</p>}
                  <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[11px]"><span aria-hidden="true" className="size-2 rounded-full" style={{ background: GROUPS[f.group].colour }} />{GROUPS[f.group].label}</p>
                </div>
              </div>
              <p className="mt-3 line-clamp-5 text-[13px] leading-snug text-white/80">{f.about}</p>
              <p className="mt-1 text-[11px] text-white/50">Press the centre to read the card.</p>
            </div>
          ) : <p className="h-[15.5rem] p-4 text-sm text-white/70">No cards.</p>}
        </div>
        <div ref={wheel} role="slider" tabIndex={0} aria-label="Click wheel. Turn it to move through the cards." aria-valuemin={1} aria-valuemax={menu ? decks.length : list.length} aria-valuenow={menu ? mi + 1 : idx + 1} aria-valuetext={menu ? decks[mi][1] : f?.name}
          onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); } else if (e.key === "PageDown") { e.preventDefault(); step(10); } else if (e.key === "PageUp") { e.preventDefault(); step(-10); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } else if (e.key === "Escape") setMenu(false); }}
          onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; wheel.current!.setPointerCapture(e.pointerId); drag.current = { last: angle(e), acc: 0 }; }}
          onPointerMove={(e) => {
            const over = (e.target as HTMLElement).closest("button");
            if (!drag.current) {
              // a mouse needs no click: moving round the ring turns the wheel
              if (e.pointerType !== "mouse" || over) { drag.current = null; hover.current = null; return; }
              if (!hover.current) { hover.current = { last: angle(e), acc: 0 }; return; }
            }
            const d = drag.current ?? hover.current!; const a = angle(e); let delta = a - d.last; if (delta > 180) delta -= 360; if (delta < -180) delta += 360; d.last = a; d.acc += delta; while (Math.abs(d.acc) >= 24) { step(d.acc > 0 ? 1 : -1); d.acc -= Math.sign(d.acc) * 24; } }}
          onPointerLeave={() => { hover.current = null; }}
          onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
          className="relative mx-auto mt-6 aspect-square w-[15rem] touch-none select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#2f6fd6]/60" style={{ background: "radial-gradient(circle at 35% 30%,#ffffff,#e4e5ea 60%,#cfd0d6)", boxShadow: "inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -4px 8px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.3)" }}>
          <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-full transition-transform duration-150" style={{ transform: `rotate(${spin}deg)`, background: "conic-gradient(from 0deg, rgba(0,0,0,0.07), rgba(255,255,255,0) 12%, rgba(0,0,0,0.07) 25%, rgba(255,255,255,0) 37%, rgba(0,0,0,0.07) 50%, rgba(255,255,255,0) 62%, rgba(0,0,0,0.07) 75%, rgba(255,255,255,0) 87%, rgba(0,0,0,0.07))" }} />
          <button type="button" onClick={toMenu} className={`absolute left-1/2 top-3 -translate-x-1/2 px-3 py-2 text-xs ${label}`} aria-pressed={menu}>MENU</button>
          <button type="button" onClick={() => step(-10)} className={`absolute left-3 top-1/2 -translate-y-1/2 px-2 py-3 text-base ${label}`} aria-label="Back ten cards">⏮</button>
          <button type="button" onClick={() => step(10)} className={`absolute right-3 top-1/2 -translate-y-1/2 px-2 py-3 text-base ${label}`} aria-label="Forward ten cards">⏭</button>
          <button type="button" onClick={shuffle} className={`absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-2 text-base ${label}`} aria-label="Shuffle: jump to a random card">⤮</button>
          <button type="button" onClick={choose} aria-label={menu ? "Choose this deck" : "Read this card"} className="absolute left-1/2 top-1/2 size-[5.2rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 active:scale-95" style={{ background: "radial-gradient(circle at 35% 30%,#fafafa,#d9dae0)", boxShadow: "inset 0 2px 3px rgba(255,255,255,0.9), inset 0 -3px 5px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)" }} />
        </div>
      </div>
      <p className="mt-6 max-w-sm text-center text-sm text-ivory/65">Turn the wheel with your finger, or just move your mouse round it (no click needed), scroll over it, or use the arrow keys. MENU picks a deck, ⤮ shuffles, and the centre opens the card.</p>
      <button type="button" onClick={() => setGrid(true)} className="btn btn-glass mt-4 !px-4 !py-2 text-sm">Browse all {FIGURES.length.toLocaleString("en-US")} cards as a list</button>
      <p className="mt-8 max-w-2xl text-center text-sm text-ivory/60">Text and pictures marked Wikipedia or Wikimedia Commons belong to their authors and are shown under the licences named on each card. Please check anything important against the scriptures or with a learned teacher.</p>
    </div>
  );
}


/** A card as a page of its own, like a ceremony on Services: the picture fills the background and the text sits on a readable panel. */
export function CardPage({ f }: { f: Figure }) {
  const story = STORIES[f.id], info = useInfo(f.id), trails = JOURNEYS.filter((j) => j.steps.includes(f.id));
  const pic = useRef<HTMLDivElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" }); // the page opens at its top, not part-way down where the Deck was
    pic.current?.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
  }, []);
  const near = [...new Set(linksOf(f.id).map((l) => l.other))].filter((id) => byId.has(id)).slice(0, 12);
  const ink = GROUPS[f.group].ink, router = useRouter();
  const back = () => { if (history.length > 1) router.back(); else router.push("/library/deck"); };
  // touching the empty space beside the card, or pressing Escape, goes back
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") back(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  return (
    <div className="min-h-[80vh] cursor-pointer" onClick={(e) => { if (!(e.target as HTMLElement).closest("article, [data-billboard], a, button, input, select, dialog")) back(); }}>
    <div className="mx-auto max-w-6xl cursor-default px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <p className="eyebrow"><button type="button" onClick={back} className="mr-3 rounded-full border border-ivory/30 px-3 py-1 normal-case tracking-normal">← Back</button><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / <Link href="/library/deck" className="underline underline-offset-4">The Deck</Link> / {f.name}</p>
      <p className="mt-2 hidden text-xs text-ivory/50 sm:block">Touch the empty space beside the card, or press Esc, to go back.</p>
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <div ref={pic} data-billboard={IMAGES[f.id]} data-title={f.name} className="lg:sticky lg:top-28">
          <Picture f={f} className="aspect-[4/5] w-full rounded-3xl border border-ivory/25 shadow-2xl" />
          {info?.credit && <p className="mt-2 text-xs text-ivory/60">Picture: {info.credit.by.replace(/^(.{3,}?)\1$/, "$1")}, {info.credit.licence}, <a href={info.credit.page} target="_blank" rel="noopener noreferrer" className="underline">Wikimedia Commons</a></p>}
        </div>
        <article className="rounded-3xl border border-ivory/20 bg-[#140a0e]/80 p-6 shadow-2xl backdrop-blur-xl sm:p-9">
          <p className="eyebrow" style={{ color: ink }}>{GROUPS[f.group].label}</p>
          {f.deva && <p className="mt-3 font-serif text-4xl text-ivory sm:text-5xl" lang="hi">{f.deva}</p>}
          <h1 className="mt-1 font-serif text-4xl text-ivory sm:text-6xl">{f.name}</h1>
          <Actions f={f} page />
          <p className="mt-6 font-serif text-xl leading-relaxed text-ivory sm:text-2xl">{f.about}</p>
          <h2 className="mt-8 font-serif text-2xl text-ivory">History and story</h2>
          {story && <p className="mt-2 text-lg leading-relaxed text-ivory/90">{story}</p>}
          {info && <>
            <p className="mt-3 text-lg leading-relaxed text-ivory/85">{info.text}</p>
            <p className="mt-1 text-xs text-ivory/60">From the Wikipedia article {info.title}, shortened, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a>.</p>
          </>}
          {!story && !info && <p className="mt-2 text-ivory/70">A fuller history for this card has not been written yet.</p>}
          {trails.length > 0 && <p className="mt-3 text-sm text-ivory/70">On the journeys: {trails.map((j) => j.title).join(", ")}</p>}
          <TextsToRead f={f} />
          <Connections f={f} />
          {near.length > 0 && <><h3 className="mt-6 font-serif text-lg text-ivory">Also in this web</h3><ul className="mt-2 flex flex-wrap gap-1.5">{near.map((id) => <li key={id}><Chip id={id} /></li>)}</ul></>}
          <Sources f={f} />
          <p className="mt-6 text-sm text-ivory/60">This is a short introduction. Traditions and tellings differ, so please read the named scripture and ask a learned teacher.</p>
        </article>
      </div>
    </div>
    </div>
  );
}
