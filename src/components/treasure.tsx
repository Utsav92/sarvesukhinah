"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import INDEX from "@/data/treasure-index.json";
import { convert, SCRIPTS, type ScriptId } from "@/lib/indic";
import IMAGES from "@/data/treasure-images.json";
import { linksFor } from "@/data/treasure-links";
import { picsFor, type Img as Pic } from "@/data/treasure-pics";

type Meta = (typeof INDEX)[number];
type Chap = { t: string; v: string[]; tr?: Record<string, string[]>; got?: boolean };
type Tr = Meta & { tr?: string[]; credit?: Record<string, string> };
const TRL: Record<string, string> = { en: "English", hi: "Hindi" };
export const SHELVES = ["Vedas", "Upanishads", "Epics and Gitas", "Puranas", "Hymns and stotras", "Saints and regional classics", "Philosophy and yoga", "Dharma and rituals", "Science and arts", "Poetry and story"];

/** Reader: pick a chapter, read it, step to the next. Chapters are fetched on demand from /treasure/<id>.json. */
export function TreasureReader({ id }: { id: string }) {
  const meta = INDEX.find((t) => t.id === id) as Tr | undefined;
  const pics = useMemo(() => (meta ? picsFor(id, meta.shelf) : []), [id, meta]);
  const [chaps, setChaps] = useState<Chap[] | null>(null);
  const [i, setI] = useState(0);
  const [find, setFind] = useState(""), [opts, setOpts] = useState(false);
  const [focusV, setFocusV] = useState(-1);
  const [speaking, setSpeaking] = useState(-1);
  const [rate, setRate] = useState(0.8);
  const run = useRef(0);
  const [err, setErr] = useState(false);
  const [sc, setSc] = useState<ScriptId>("orig");
  const [tl, setTl] = useState<string[]>(["en"]);
  useEffect(() => { const v = localStorage.getItem("treasure-script") as ScriptId | null; if (v) setTimeout(() => setSc(v), 0); }, []);
  const pick = (v: ScriptId) => { setSc(v); localStorage.setItem("treasure-script", v); };
  const [split, setSplit] = useState(false);
  useEffect(() => { fetch(`/treasure/${id}.json`).then((r) => r.json()).then((d) => {
    setSplit(!!d.split); setChaps(d.chapters); const [hc, hv] = location.hash.slice(1).split(".").map(Number); if (hc > 0 && hc <= d.chapters.length) { setI(hc - 1); if (hv > 0) setFocusV(hv - 1); }
  }).catch(() => setErr(true)); }, [id]);
  useEffect(() => { if (!chaps) return; if (focusV < 0) { history.replaceState(null, "", `#${i + 1}`); window.scrollTo({ top: 0 }); } else setTimeout(() => document.getElementById(`v-${focusV}`)?.scrollIntoView({ block: "center" }), 60); }, [i, chaps, focusV]);
  useEffect(() => () => { run.current++; if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }, [id]);
  // big texts arrive one chapter at a time; the next chapter is fetched ahead of use
  useEffect(() => {
    if (!split || !chaps) return;
    let live = true;
    for (const k of [i, i + 1]) {
      if (k >= chaps.length || chaps[k].got) continue;
      fetch(`/treasure/${id}/${k}.json`).then((r) => r.json()).then((d) => {
        if (live) setChaps((cur) => cur && cur[k] && !cur[k].got ? cur.map((x, j) => j === k ? { ...x, v: d.v, tr: d.tr, got: true } : x) : cur);
      }).catch(() => { if (live && k === i) setErr(true); });
    }
    return () => { live = false; };
  }, [split, chaps, i, id]);
  const [apiHits, setApiHits] = useState<{ c: number; v: number; label: string }[]>([]);
  useEffect(() => {
    const q = find.trim();
    if (!split || q.length < 2) { const t = setTimeout(() => setApiHits([]), 0); return () => clearTimeout(t); }
    const t = setTimeout(() => { fetch(`/api/treasure/search?q=${encodeURIComponent(q)}&id=${id}`).then((r) => r.json()).then((d) => setApiHits((d.hits ?? []).map((h: { c: number; v: number; ch: string; text: string }) => ({ c: h.c, v: h.v, label: `${h.ch} · ${h.text}` })))).catch(() => setApiHits([])); }, 350);
    return () => clearTimeout(t);
  }, [find, split, id]);
  const hits = useMemo(() => {
    const s = find.trim(); if (!chaps || s.length < 2 || split) return [];
    const out: { c: number; v: number }[] = [];
    chaps.forEach((c, ci) => c.v.forEach((v, vi) => { if (out.length < 40 && v.includes(s)) out.push({ c: ci, v: vi }); }));
    return out;
  }, [chaps, find, split]);
  if (!meta) return <p className="mx-auto max-w-3xl px-4 py-24">That text is not on the shelf yet.</p>;
  const c = chaps?.[i];
  const waiting = split && !!c && !c.got;
  const isEnglish = false;
  const from = meta?.script === "iast" ? "iast" : "deva";
  const show = (t: string) => (isEnglish ? t : convert(t, from, sc));
  const canSpeak = typeof speechSynthesis !== "undefined";
  const stop = () => { run.current++; if (canSpeak) speechSynthesis.cancel(); setSpeaking(-1); };
  const speak = (start = 0) => {
    if (!c || !canSpeak) return;
    stop(); const my = run.current; let k = start;
    const voices = speechSynthesis.getVoices(), voice = voices.find((x) => x.lang.toLowerCase().startsWith("sa")) ?? voices.find((x) => x.lang.toLowerCase().startsWith("hi"));
    const next = () => {
      if (my !== run.current || k >= c.v.length) { if (my === run.current) setSpeaking(-1); return; }
      setSpeaking(k);
      const u = new SpeechSynthesisUtterance(convert(c.v[k], from, "deva").replace(/[\u0951\u0952\u0953\u0954\u1cd0-\u1cff]/g, "").replace(/[०-९0-9]+/g, " ").replace(/[«»\[\]]/g, " "));
      u.lang = voice?.lang ?? "hi-IN"; if (voice) u.voice = voice; u.rate = rate; u.onend = () => { k++; next(); }; u.onerror = () => { if (my === run.current) setSpeaking(-1); };
      speechSynthesis.speak(u);
    };
    next();
  };
  return (
    <article className="mx-auto mb-24 max-w-7xl rounded-3xl border border-[#c79a46]/30 bg-[#0a0d16]/90 p-5 sm:p-8">
      {err && <p>Could not load this text. Please refresh.</p>}
      {!chaps && !err && <p>Opening the text…</p>}
      {chaps && c && <>
        <div>
        <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Chapter" value={i} onChange={(e) => setI(Number(e.target.value))} className="max-w-full rounded-full border border-white/20 bg-[#0a0d16] px-4 py-2 text-ivory">
            {chaps.map((x, k) => <option key={k} value={k}>{x.t}</option>)}
          </select>
          <button type="button" disabled={i === 0} onClick={() => setI(i - 1)} className="rounded-full border border-white/25 px-4 py-2 disabled:opacity-40">← Previous</button>
          <button type="button" disabled={i === chaps.length - 1} onClick={() => setI(i + 1)} className="rounded-full border border-white/25 px-4 py-2 disabled:opacity-40">Next →</button>
        </div>
        <button type="button" onClick={() => setOpts(!opts)} aria-expanded={opts} className="mt-3 rounded-full border border-white/25 px-4 py-2 text-sm lg:hidden">Reading options: script, translation, listen {opts ? "▴" : "▾"}</button>
        <div className={opts ? "" : "hidden lg:block"}>
        {!isEnglish && <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <label htmlFor="tr-script" className="text-ivory/80">Read in</label>
          <select id="tr-script" value={sc} onChange={(e) => pick(e.target.value as ScriptId)} className="rounded-full border border-white/20 bg-[#0a0d16] px-4 py-2 text-ivory">
            {SCRIPTS.map((x) => <option key={x.id} value={x.id}>{x.label}{x.native && x.id !== "iast" ? ` · ${x.native}` : ""}</option>)}
          </select>
        </div>}
        {!isEnglish && sc !== "orig" && <p className="mt-2 text-xs text-ivory/70">This shows the same Sanskrit in another script. It is not a translation, and does not change the translations shown below it.{sc === "ta" && " Tamil script has no letters for aspirated or voiced sounds, so those carry a small number (², ³, ⁴)."}{(sc === "bn" || sc === "as") && " Vedic accent marks are kept as they were because these scripts have no matching signs."}</p>}
        {meta.tr && <fieldset className="mt-3 flex flex-wrap items-center gap-3 text-sm"><legend className="sr-only">Translations</legend><span className="text-ivory/80">Translation</span>
          {meta.tr.map((k) => <label key={k} className="flex items-center gap-1.5"><input type="checkbox" checked={tl.includes(k)} onChange={() => setTl(tl.includes(k) ? tl.filter((x) => x !== k) : [...tl, k])} />{TRL[k] ?? k}</label>)}
        </fieldset>}
        {canSpeak && <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          {speaking < 0 ? <button type="button" onClick={() => speak(0)} className="rounded-full border border-[#c79a46] px-4 py-2 text-[#e3b861]">▶ Listen to this chapter</button>
            : <button type="button" onClick={stop} className="rounded-full border border-[#c79a46] px-4 py-2 text-[#e3b861]">■ Stop</button>}
          <label className="flex items-center gap-2 text-ivory/80">Speed <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="rounded-full border border-white/20 bg-[#0a0d16] px-3 py-1.5 text-ivory"><option value={0.6}>Slow</option><option value={0.8}>Steady</option><option value={1}>Normal</option></select></label>
          <span className="basis-full text-xs text-ivory/65">This is a synthetic voice from your browser, not a traditional recitation. It does not reproduce Vedic accents, and Sanskrit is read with the nearest Hindi voice if no Sanskrit voice is installed.</span>
        </div>}
        <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find a word in this text (Devanagari)…" aria-label="Find in text" className="mt-4 w-full !rounded-full !border-white/20 !bg-white/5 px-5 py-2" />
        {(hits.length > 0 || apiHits.length > 0) && <ul className="mt-3 max-h-48 overflow-y-auto rounded-2xl border border-white/15 p-3 text-sm">
          {split ? apiHits.map((h, k) => <li key={k}><button type="button" className="text-left underline decoration-dotted" onClick={() => { setFocusV(h.v); setI(h.c); setFind(""); }}>{h.label}</button></li>)
            : hits.map((h, k) => <li key={k}><button type="button" className="text-left underline decoration-dotted" onClick={() => { setI(h.c); setFind(""); }}>{chaps[h.c].t} · {chaps[h.c].v[h.v].slice(0, 70)}…</button></li>)}
        </ul>}
        </div>
        <h2 className="mt-8 text-2xl">{c.t}</h2>
        {waiting && <p role="status" className="mt-4 text-ivory/75">Opening this chapter…</p>}
        <div lang={isEnglish ? "en" : sc === "iast" ? "sa-Latn" : sc === "orig" ? (id === "ramcharitmanas" ? "awa" : meta.script === "iast" ? "sa-Latn" : "sa") : "sa"} className="mt-4 space-y-5 text-lg leading-loose">
          {c.v.map((v, k) => <div key={k} id={`v-${k}`} className={speaking === k || focusV === k ? "rounded-xl bg-[#c79a46]/15 p-2 -m-2" : ""}><p className="whitespace-pre-line">{show(v.replace(/\n{2,}/g, "\n"))}</p>
            {meta.tr?.filter((l) => tl.includes(l)).map((l) => { const x = c.tr?.[l]?.[k]; return <p key={l} lang={l} className="mt-2 border-l-2 border-[#c79a46]/60 pl-3 text-base leading-relaxed text-ivory/85"><span className="mr-2 text-xs uppercase tracking-wide text-[#e3b861]">{TRL[l]}</span>{x || <em className="text-ivory/50">No {TRL[l]} translation for this verse in the dataset.</em>}</p>; })}</div>)}
        </div>
        {meta.credit && <p className="mt-6 text-xs text-ivory/70">{meta.tr?.map((l) => <span key={l} className="block">{TRL[l]}: {meta.credit?.[l]}.</span>)}</p>}
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[20rem_minmax(0,1fr)]"><ChapterPic img={pics[i % Math.max(1, pics.length)]} title={c.t} tall /><ChapterGrid chaps={chaps} cur={i} pick={(k) => { setFocusV(-1); setI(k); }} pics={pics} cols="grid-cols-3 sm:grid-cols-4 lg:grid-cols-6" /></div>
        </div>
        </div>
        <Manuscripts id={id} />
        <Connections id={id} />
        <p className="mt-10 border-t border-white/15 pt-4 text-xs text-ivory/65">Source: {meta.source}, licence {meta.licence}, via {meta.repo}. The text is shown as in that dataset and may contain errors or gaps; check a printed edition before relying on a wording. No commentary or translation is copied.</p>
      </>}
    </article>
  );
}

type Img = { title: string; thumb: string; page: string; creator: string; credit: string; licence: string; date: string };
const imgs = IMAGES as Record<string, Img[]>;
function Manuscripts({ id }: { id: string }) {
  const list = imgs[id] ?? (id.startsWith("upanishad-") ? imgs["upanishad-isha"] : undefined);
  if (!list?.length) return null;
  return (
    <section className="mt-10" aria-label="Manuscripts and pictures">
      <h3 className="text-xl">Manuscripts and pictures</h3>
      <p className="mt-1 text-xs text-ivory/65">From Wikimedia Commons, with each file&apos;s licence. They are general examples of manuscripts of this work or tradition, not necessarily of the edition shown above.</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {list.map((m) => (
          <li key={m.page} className="text-xs text-ivory/75">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <a href={m.page} target="_blank" rel="noreferrer noopener"><img src={m.thumb} alt={m.title} loading="lazy" referrerPolicy="no-referrer" className="aspect-[4/3] w-full rounded-lg border border-white/15 object-cover" /></a>
            <span className="mt-1 block line-clamp-2">{m.title}</span>
            <span className="block text-ivory/55">{[m.creator, m.date].filter(Boolean).join(", ")} · {m.licence}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A small map of what this text connects to: figure cards in the Deck and related texts. Links are hand-written, not inferred. */
function Connections({ id }: { id: string }) {
  const L = linksFor(id);
  if (!L) return null;
  const nodes = [...L.cards.slice(0, 10).map((c) => ({ key: `c-${c.id}`, label: c.name, href: `/library/deck#${c.id}`, kind: "card" as const })), ...L.texts.slice(0, 8).map((t) => ({ key: `t-${t.id}`, label: t.title, href: `/library/treasure/${t.id}`, kind: "text" as const }))];
  const pos = (k: number) => { const a = (k / nodes.length) * Math.PI * 2 - Math.PI / 2; return { x: 50 + 38 * Math.cos(a), y: 50 + 38 * Math.sin(a) }; };
  return (
    <section className="mt-10" aria-label="Connections">
      <h3 className="text-xl">Connections</h3>
      <p className="mt-1 text-xs text-ivory/65">{L.why}. Gold circles are figures in the Deck; blue ones are other texts.</p>
      <div className="relative mx-auto mt-3 aspect-square w-full max-w-md" role="group" aria-label="Map of connections">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">{nodes.map((nd, k) => { const q = pos(k); return <line key={nd.key} x1="50" y1="50" x2={q.x} y2={q.y} stroke={nd.kind === "card" ? "#c79a46" : "#5b8def"} strokeOpacity=".5" strokeWidth=".4" />; })}</svg>
        <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-[#c79a46] bg-[#0a0d16] p-1 text-center text-[10px] leading-tight">{(INDEX.find((t) => t.id === id)?.title ?? "").slice(0, 28)}</span>
        {nodes.map((nd, k) => { const q = pos(k); return (
          <Link key={nd.key} href={nd.href} style={{ left: `${q.x}%`, top: `${q.y}%` }} className={`absolute max-w-[7rem] -translate-x-1/2 -translate-y-1/2 rounded-full border px-2 py-1 text-center text-[11px] leading-tight hover:bg-white/10 ${nd.kind === "card" ? "border-[#c79a46] text-[#e3b861]" : "border-[#5b8def] text-[#9db8f5]"}`}>{nd.label.length > 26 ? nd.label.slice(0, 24) + "…" : nd.label}</Link>
        ); })}
      </div>
    </section>
  );
}

/** Results of the cross-text search. */
export function TreasureSearch() {
  const [q, setQ] = useState(""), [data, setData] = useState<{ hits: { id: string; title: string; c: number; v: number; ch: string; text: string; lang: string }[]; texts: { id: string; title: string; shelf: string }[]; scanned: number } | null>(null), [busy, setBusy] = useState(false);
  useEffect(() => {
    const u = new URLSearchParams(location.search).get("q") ?? ""; if (u.length < 2) return;
    setTimeout(() => { setQ(u); setBusy(true); }, 0);
    fetch(`/api/treasure/search?q=${encodeURIComponent(u)}`).then((r) => r.json()).then((d) => { setData(d); setBusy(false); }).catch(() => setBusy(false));
  }, []);
  return (
    <section className="mx-auto max-w-3xl px-4 pb-24 sm:px-6">
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim().length > 1) { location.href = `/library/treasure/search?q=${encodeURIComponent(q.trim())}`; } }} className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search all texts" placeholder="agni, अग्नि, karma, yoga…" className="min-w-0 flex-1 !rounded-full !border-white/20 !bg-white/5 px-5 py-2" />
        <button type="submit" className="rounded-full border border-[#c79a46] px-5 py-2 text-[#e3b861]">Search</button>
      </form>
      <div className="mt-6 rounded-3xl border border-[#c79a46]/30 bg-[#0a0d16]/90 p-5">
        {busy && <p>Searching every text…</p>}
        {data && <>
          <p className="text-sm text-ivory/75">{data.hits.length >= 90 ? "First 90 matches" : `${data.hits.length} matches`} in {data.scanned} texts. Up to 4 per text. Roman letters are matched in both Devanagari and IAST; English and Hindi translations are searched where a text has them.</p>
          {data.texts.length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{data.texts.map((t) => <li key={t.id}><Link href={`/library/treasure/${t.id}`} className="rounded-full border border-[#5b8def] px-3 py-1 text-sm text-[#9db8f5]">{t.title}</Link></li>)}</ul>}
          <ul className="mt-4 space-y-3">{data.hits.map((h, k) => (
            <li key={k}><Link href={`/library/treasure/${h.id}#${h.c + 1}.${h.v + 1}`} className="block rounded-xl border border-white/10 p-3 hover:border-[#c79a46]">
              <span className="text-xs text-[#e3b861]">{h.title} · {h.ch}{h.lang !== "sa" ? ` · ${h.lang === "en" ? "English" : "Hindi"} translation` : ""}</span>
              <span lang={h.lang === "en" ? "en" : "sa"} className="mt-1 block text-ivory/90">{h.text}</span></Link></li>))}</ul>
          {data.hits.length === 0 && <p className="mt-3">No match. Try fewer letters, or the Devanagari spelling.</p>}
        </>}
      </div>
    </section>
  );
}

/** Every chapter as a small picture card (the text's own manuscripts, repeated in turn), a page of 24 at a time. */
function ChapterGrid({ chaps, cur, pick, pics, cols }: { chaps: Chap[]; cur: number; pick: (i: number) => void; pics: Pic[]; cols: string }) {
  const per = 24, [page, setPage] = useState(Math.floor(cur / per)), last = Math.ceil(chaps.length / per) - 1;
  useEffect(() => { const t = setTimeout(() => setPage(Math.floor(cur / per)), 0); return () => clearTimeout(t); }, [cur]);
  const from = page * per;
  return (
    <details open className="mt-4 rounded-2xl border border-white/15 p-2">
      <summary className="cursor-pointer text-sm text-ivory/85">All {chaps.length} chapters, with pictures</summary>
      <ul className={`mt-3 grid gap-2 ${cols}`}>
        {chaps.slice(from, from + per).map((c, k) => { const i = from + k, im = pics[i % Math.max(1, pics.length)]; return (
          <li key={i}><button type="button" onClick={() => pick(i)} aria-current={i === cur} className={`block w-full overflow-hidden rounded-xl border text-left ${i === cur ? "border-[#c79a46]" : "border-white/15 hover:border-[#c79a46]/70"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {im ? <img src={im.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" className="aspect-[4/3] w-full object-cover" /> : <span className="block aspect-[4/3] bg-white/10" />}
            <span className="block p-1.5 text-[11px] leading-tight"><span className="text-[#e3b861]">{i + 1}</span> {c.t}</span>
          </button></li>); })}
      </ul>
      {last > 0 && <div className="mt-3 flex items-center justify-center gap-3 text-sm">
        <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded-full border border-white/25 px-3 py-1 disabled:opacity-40">← Earlier</button>
        <span>{from + 1}–{Math.min(chaps.length, from + per)} of {chaps.length}</span>
        <button type="button" disabled={page >= last} onClick={() => setPage(page + 1)} className="rounded-full border border-white/25 px-3 py-1 disabled:opacity-40">Later →</button>
      </div>}
      <p className="mt-2 text-[11px] text-ivory/55">Pictures are general manuscript images from Wikimedia Commons, repeated across chapters; they do not show that chapter&apos;s own page.</p>
    </details>
  );
}

/** The picture beside the text: a different one for each chapter, with its licence. */
function ChapterPic({ img, title, tall, compact }: { img?: Pic; title: string; tall?: boolean; compact?: boolean }) {
  if (!img) return null;
  return (
    <figure className="mb-4">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={img.thumb} alt={`${img.title}. A picture for ${title}, not that chapter's own page.`} referrerPolicy="no-referrer" className={`w-full rounded-2xl border border-white/15 object-cover ${tall ? "aspect-[4/5]" : "aspect-square"}`} />
      <figcaption className={`mt-1 text-[11px] leading-tight text-ivory/60 ${compact ? "line-clamp-2" : ""}`}>{img.title}{img.page ? <> · <a href={img.page} target="_blank" rel="noreferrer noopener" className="underline">Wikimedia Commons</a>, {img.licence}</> : " · Deck picture"}</figcaption>
    </figure>
  );
}
