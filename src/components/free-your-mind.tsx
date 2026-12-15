"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import data from "@/data/free-your-mind.json";
import songsData from "@/data/free-your-mind-songs.json";

type God = (typeof data)[number];
type Song = { id: string; god: string; godName: string; godNameHi: string; title: string; titleHi: string; cat: string; audio: string; en?: string; hi?: string; };
const GODS = data as God[];
const SONGS = songsData as Song[];
const DRACO = "/free-your-mind/draco/";
const KIND: Record<string, [string, string, string]> = { bhajan: ["Bhajans and aartis", "भजन और आरती", "Bhajan"], chanting: ["Sacred chants", "पवित्र मंत्र", "Chant"], narration: ["Stories", "कथाएँ", "Story"] };
// Four temple collections have no 3D figure of their own: show the figure closest to their cover in the original app.
const SHOWN_AS: Record<string, string> = { dhandhanwalidadi: "durga", shyambaba: "radhakrishna", ranisatidadi: "lakshmi", salasarbalaji: "hanuman" };
const godOf = (s: Song) => GODS.find((g) => g.id === (SHOWN_AS[s.god] ?? s.god)) ?? GODS[0];
const SAFFRON = "#e3b861";
const STEP = 24;
const MENUS: { key: string; en: string; hi: string; n: number; god: string }[] = (() => {
  const seen = new Map<string, Song>(); SONGS.forEach((s) => { if (!seen.has(s.god)) seen.set(s.god, s); });
  return [...seen.values()].map((s) => ({ key: "g:" + s.god, en: s.godName, hi: s.godNameHi, n: SONGS.filter((x) => x.god === s.god).length, god: s.god }));
})();
const inMenu = (key: string) => SONGS.filter((s) => s.god === key.slice(2));

const hash = (t: string) => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
/** A cover made from the song itself: its own colours, its own crop of the deity's picture, and its own lettering. */
function Cover({ song, size, hi }: { song: Song; size: "sm" | "md" | "lg"; hi: boolean }) {
  const h = hash(song.id), hue = (345 + (h % 75)) % 360, hue2 = (hue + 10 + ((h >> 8) % 30)) % 360, zoom = 1.5 + ((h >> 4) % 8) / 10, px = (h >> 12) % 100, py = (h >> 18) % 100, rot = ((h >> 6) % 4) * 90;
  const title = hi ? song.titleHi : song.title, glyph = Array.from(title.replace(/^(Shri|Om|Jai|Sri|श्री|ॐ|जय)\s+/i, ""))[0] ?? "ॐ";
  const dim = size === "sm" ? "size-11 text-xl" : size === "md" ? "size-24 text-5xl" : "size-40 text-7xl";
  const g = SHOWN_AS[song.god] ?? song.god;
  return (
    <span aria-hidden className={`relative block shrink-0 overflow-hidden rounded-lg ${dim}`} style={{ background: `linear-gradient(${135 + (h % 90)}deg,hsl(${hue} 70% 30%),hsl(${hue2} 75% 12%))` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/free-your-mind/images/${g}.webp`} alt="" loading="lazy" className="absolute inset-0 size-full object-cover opacity-60 mix-blend-overlay" style={{ transform: `scale(${zoom}) rotate(${rot}deg)`, objectPosition: `${px}% ${py}%` }} />
      <span className="absolute inset-0" style={{ background: `radial-gradient(circle at ${30 + (h % 40)}% ${25 + ((h >> 3) % 30)}%,hsl(${hue} 90% 70% / .35),transparent 60%)` }} />
      <span className="absolute inset-0 grid place-items-center font-serif font-semibold text-white" style={{ textShadow: "0 2px 10px rgba(0,0,0,.7)" }}>{glyph}</span>
      {size !== "sm" && <span className="absolute inset-x-0 bottom-0 bg-black/55 px-1.5 py-1 text-center font-sans text-[9px] font-medium leading-tight text-white" style={{ fontSize: size === "lg" ? 11 : 9 }}>{(hi ? song.godNameHi : song.godName)}</span>}
    </span>
  );
}
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export function FreeYourMind() {
  const [hi, setHi] = useState(false);
  const [ready, setReady] = useState(false), [loaded, setLoaded] = useState(false);
  const [mk, setMk] = useState("g:ganesha"), [idx, setIdx] = useState(0), [menu, setMenu] = useState(false), [mi, setMi] = useState(0), [spin, setSpin] = useState(0);
  const [now, setNow] = useState(""), [paused, setPaused] = useState(true), [shuffle, setShuffle] = useState(false), [prog, setProg] = useState({ t: 0, d: 0 });
  const [q, setQ] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const list = useMemo(() => inMenu(mk), [mk]);
  const cur: Song = list[Math.min(idx, list.length - 1)] ?? SONGS[0];
  const god = godOf(cur);
  const L = (en: string, h: string) => (hi ? h : en);

  useEffect(() => {
    let live = true;
    import("@google/model-viewer").then((m) => {
      (m.ModelViewerElement as unknown as { dracoDecoderLocation: string }).dracoDecoderLocation = DRACO;
      if (live) setReady(true);
    }).catch(() => undefined);
    return () => { live = false; };
  }, []);
  useEffect(() => () => { audio.current?.pause(); }, []);

  const st = useRef({ menu, n: list.length, shuffle, list, now });
  useEffect(() => { st.current = { menu, n: list.length, shuffle, list, now }; });

  const api = useRef({ next: () => {} });
  const startSong = useCallback((s: Song) => {
    if (!s.audio) return;
    audio.current?.pause();
    const a = new Audio(s.audio);
    a.onended = () => api.current.next();
    a.ontimeupdate = () => setProg({ t: a.currentTime, d: a.duration || 0 });
    a.onplay = () => setPaused(false); a.onpause = () => setPaused(true);
    audio.current = a; setNow(s.id); setProg({ t: 0, d: 0 });
    void a.play().catch(() => setPaused(true));
  }, []);
  useEffect(() => {
    api.current.next = () => {
      const { list: l, shuffle: sh, now: nid } = st.current; if (!l.length) return;
      const ok = l.map((x, i) => (x.audio ? i : -1)).filter((i) => i >= 0); if (!ok.length) return;
      const at = Math.max(0, l.findIndex((x) => x.id === nid));
      const ni = sh ? ok[Math.floor(Math.random() * ok.length)] : (ok.find((i) => i > at) ?? ok[0]);
      setIdx(ni); setLoaded((v) => v && l[ni] && godOf(l[ni]).id === godOf(l[at]).id); startSong(l[ni]);
    };
  }, [startSong]);

  const step = useCallback((d: number) => {
    const { menu: m, n } = st.current;
    setSpin((a) => a + d * STEP);
    if (m) setMi((i) => Math.min(MENUS.length - 1, Math.max(0, i + d)));
    else if (n) setIdx((i) => (i + d + n * 100) % n);
    try { navigator.vibrate?.(4); } catch { /* not supported */ }
  }, []);

  const wheel = useRef<HTMLDivElement>(null), drag = useRef<{ last: number; acc: number } | null>(null), hover = useRef<{ last: number; acc: number } | null>(null);
  const angle = (e: React.PointerEvent) => { const r = wheel.current!.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  useEffect(() => {
    const el = wheel.current; if (!el) return;
    let acc = 0;
    const on = (e: WheelEvent) => { e.preventDefault(); acc += e.deltaY; while (Math.abs(acc) >= 40) { step(acc > 0 ? 1 : -1); acc -= Math.sign(acc) * 40; } };
    el.addEventListener("wheel", on, { passive: false });
    return () => el.removeEventListener("wheel", on);
  }, [step]);

  const pickMenu = (key: string) => { setMk(key); setIdx(0); setMenu(false); };
  const toggle = () => {
    if (!cur.audio) return;
    if (now === cur.id && audio.current) { if (audio.current.paused) void audio.current.play(); else audio.current.pause(); return; }
    startSong(cur);
  };
  const choose = () => { if (menu) pickMenu(MENUS[mi].key); else toggle(); };
  const doShuffle = () => {
    const on = !shuffle; setShuffle(on); setMenu(false); setSpin((a) => a + 360);
    const ok = list.map((x, i) => (x.audio ? i : -1)).filter((i) => i >= 0);
    if (on && ok.length) { const ni = ok[Math.floor(Math.random() * ok.length)]; setIdx(ni); startSong(list[ni]); }
  };
  const toMenu = () => setMenu((m) => { if (!m) setMi(Math.max(0, MENUS.findIndex((d) => d.key === mk))); return !m; });
  const playFromList = (s: Song) => { setIdx(list.indexOf(s)); setMenu(false); if (s.audio) startSong(s); };
  const label = "font-semibold tracking-wide text-[#6b6b70]";
  const playing = now === cur.id && !paused;
  const query = q.trim().toLowerCase();
  const rows = list.filter((x) => !query || `${x.title} ${x.titleHi} ${x.godName} ${x.en ?? ""} ${x.hi ?? ""}`.toLowerCase().includes(query));

  return (
    <div className="relative overflow-hidden rounded-[2rem] border border-[#c79a46]/40 bg-black/45 p-4 text-ivory shadow-[0_30px_90px_rgba(0,0,0,0.5)] backdrop-blur-sm sm:p-8">
      <div aria-hidden className="pointer-events-none absolute -right-24 top-10 size-[28rem] rounded-full opacity-20 blur-3xl" style={{ background: "radial-gradient(circle,#c79a46 0%,transparent 65%)" }} />
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm uppercase tracking-[0.3em]" style={{ color: SAFFRON }}>{L("Now in the temple", "अभी मंदिर में")}</p>
        <button type="button" aria-pressed={hi} onClick={() => setHi(!hi)} lang={hi ? "en" : "hi"} className="rounded-full border border-white/25 bg-white/5 px-4 py-1.5 text-sm hover:bg-white/10">{hi ? "English" : "हिन्दी"}</button>
      </div>

      <div className="relative mt-6 grid items-start gap-8 lg:grid-cols-[22rem_1fr]">
        {/* the player */}
        <div className="mx-auto flex w-full max-w-[22rem] flex-col items-center">
          <div className="w-full rounded-[2.2rem] border border-white/60 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_2px_3px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(0,0,0,0.18)]" style={{ background: "linear-gradient(160deg,#f3f3f5 0%,#d4d5da 55%,#bfc0c7 100%)" }}>
            <div className="overflow-hidden rounded-xl border-[3px] border-[#8b8c93] bg-[#0d1117] shadow-[inset_0_0_14px_rgba(0,0,0,0.9)]" aria-live="polite">
              <div className="flex items-center justify-between border-b border-white/15 bg-gradient-to-b from-[#8a6a2c] to-[#3d2c10] px-3 py-1 text-[11px] font-semibold text-white">
                <span className="truncate">{menu ? L("Choose", "चुनें") : `${shuffle ? "⤮ " : ""}${hi ? MENUS.find((m) => m.key === mk)?.hi : MENUS.find((m) => m.key === mk)?.en}`}</span>
                <span aria-hidden="true">{menu ? `${mi + 1}/${MENUS.length}` : `${Math.min(idx, list.length - 1) + 1}/${list.length}`}</span>
              </div>
              {menu ? (
                <ul className="h-[15.5rem] overflow-hidden py-1 text-sm" role="listbox" aria-label={L("Deities", "देवता")}>
                  {MENUS.map((m, i) => Math.abs(i - mi) <= 6 && (
                    <li key={m.key} role="option" aria-selected={i === mi} className={`flex items-center gap-2 px-3 py-[5px] ${i === mi ? "bg-[#c79a46] text-black" : "text-white/85"}`}><span className="truncate">{hi ? m.hi : m.en}</span><span className="ml-auto text-xs opacity-70">{m.n}</span></li>
                  ))}
                </ul>
              ) : (
                <div key={cur.id} className="h-[15.5rem] p-3 text-white">
                  <div className="flex gap-3">
                    <Cover song={cur} size="md" hi={hi} />
                    <div className="min-w-0">
                      <p className="font-serif text-lg font-semibold leading-tight" lang={hi ? "hi" : "en"}>{hi ? cur.titleHi : cur.title}</p>
                      <p className="mt-1 text-sm text-white/75">{hi ? cur.godNameHi : cur.godName}</p>
                      <p className="mt-1.5 inline-block rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{KIND[cur.cat][hi ? 1 : 2]}</p>
                    </div>
                  </div>
                  <p className="mt-5 flex items-center gap-2 text-[12px] text-white/80"><span aria-hidden>{playing ? "▶" : now === cur.id ? "❚❚" : "■"}</span>{!cur.audio ? L("No recording yet. The words are shown.", "अभी रिकॉर्डिंग नहीं है। शब्द दिखाए गए हैं।") : playing ? L("Playing", "बज रहा है") : now === cur.id ? L("Paused", "रुका हुआ") : L("Press the centre to play", "चलाने के लिए बीच का बटन दबाएँ")}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full" style={{ width: now === cur.id && prog.d ? `${(prog.t / prog.d) * 100}%` : "0%", background: SAFFRON }} /></div>
                  <p className="mt-1 flex justify-between text-[11px] text-white/55"><span>{now === cur.id ? mmss(prog.t) : "0:00"}</span><span>{now === cur.id && prog.d ? mmss(prog.d) : ""}</span></p>
                  <p className="mt-2 text-[11px] text-white/50">{shuffle ? L("Shuffle is on: the next song is a surprise.", "शफ़ल चालू है: अगला गीत अचानक होगा।") : L("Turn the wheel to browse.", "ब्राउज़ करने के लिए चक्र घुमाएँ।")}</p>
                </div>
              )}
            </div>
            <div ref={wheel} role="slider" tabIndex={0} aria-label={L("Click wheel. Turn it to move through the songs.", "क्लिक व्हील। गीतों में आगे-पीछे जाने के लिए घुमाएँ।")} aria-valuemin={1} aria-valuemax={menu ? MENUS.length : Math.max(1, list.length)} aria-valuenow={menu ? mi + 1 : idx + 1} aria-valuetext={menu ? MENUS[mi].en : cur.title}
              onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); } else if (e.key === "PageDown") { e.preventDefault(); step(10); } else if (e.key === "PageUp") { e.preventDefault(); step(-10); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } else if (e.key === "Escape") setMenu(false); }}
              onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; wheel.current!.setPointerCapture(e.pointerId); drag.current = { last: angle(e), acc: 0 }; }}
              onPointerMove={(e) => {
                const over = (e.target as HTMLElement).closest("button");
                if (!drag.current) {
                  if (e.pointerType !== "mouse" || over) { drag.current = null; hover.current = null; return; }
                  if (!hover.current) { hover.current = { last: angle(e), acc: 0 }; return; }
                }
                const d = drag.current ?? hover.current!; const a = angle(e); let delta = a - d.last; if (delta > 180) delta -= 360; if (delta < -180) delta += 360; d.last = a; d.acc += delta; while (Math.abs(d.acc) >= STEP) { step(d.acc > 0 ? 1 : -1); d.acc -= Math.sign(d.acc) * STEP; } }}
              onPointerLeave={() => { hover.current = null; }}
              onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
              className="relative mx-auto mt-6 aspect-square w-[15rem] touch-none select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#c79a46]/60" style={{ background: "radial-gradient(circle at 35% 30%,#ffffff,#e4e5ea 60%,#cfd0d6)", boxShadow: "inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -4px 8px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.3)" }}>
              <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-full transition-transform duration-150" style={{ transform: `rotate(${spin}deg)`, background: "conic-gradient(from 0deg, rgba(0,0,0,0.07), rgba(255,255,255,0) 12%, rgba(0,0,0,0.07) 25%, rgba(255,255,255,0) 37%, rgba(0,0,0,0.07) 50%, rgba(255,255,255,0) 62%, rgba(0,0,0,0.07) 75%, rgba(255,255,255,0) 87%, rgba(0,0,0,0.07))" }} />
              <button type="button" onClick={toMenu} className={`absolute left-1/2 top-3 -translate-x-1/2 px-3 py-2 text-xs ${label}`} aria-pressed={menu}>MENU</button>
              <button type="button" onClick={() => step(-1)} className={`absolute left-3 top-1/2 -translate-y-1/2 px-2 py-3 text-base ${label}`} aria-label={L("Previous song", "पिछला गीत")}>⏮</button>
              <button type="button" onClick={() => step(1)} className={`absolute right-3 top-1/2 -translate-y-1/2 px-2 py-3 text-base ${label}`} aria-label={L("Next song", "अगला गीत")}>⏭</button>
              <button type="button" onClick={doShuffle} aria-pressed={shuffle} className={`absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-2 text-base ${shuffle ? "text-[#b07d1f]" : label}`} aria-label={L("Shuffle: play songs at random", "शफ़ल: गीत बेतरतीब बजाएँ")}>⤮</button>
              <button type="button" onClick={choose} disabled={!menu && !cur.audio} aria-label={menu ? L("Choose", "चुनें") : playing ? L("Pause", "रोकें") : L("Play", "चलाएँ")} className="absolute left-1/2 top-1/2 grid size-[5.2rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-black/10 text-lg text-[#6b6b70] active:scale-95 disabled:opacity-40" style={{ background: "radial-gradient(circle at 35% 30%,#fafafa,#d9dae0)", boxShadow: "inset 0 2px 3px rgba(255,255,255,0.9), inset 0 -3px 5px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)" }}>{menu ? "●" : playing ? "❚❚" : "▶"}</button>
            </div>
          </div>
          <p className="mt-5 max-w-xs text-center text-sm text-ivory/70">{L("Turn the wheel with your finger, or move your mouse round it, or use the arrow keys. MENU picks a collection, ⤮ plays at random, and the centre plays or pauses.", "चक्र को उँगली से घुमाएँ, या माउस घुमाएँ, या तीर कुंजियाँ दबाएँ। MENU संग्रह चुनता है, ⤮ बेतरतीब बजाता है, और बीच का बटन चलाता या रोकता है।")}</p>
        </div>

        {/* the stage */}
        <div className="min-w-0">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-black/30">
            <div className="relative h-[52vh] min-h-[340px] max-h-[560px]">
              {ready && (() => { const MV = "model-viewer" as any; /* eslint-disable-line @typescript-eslint/no-explicit-any */ return (
                <MV key={god.id} src={god.model} alt={`3D model of ${god.name}`} camera-controls="" auto-rotate="" auto-rotate-delay="1500" shadow-intensity="1" exposure="1.1" interaction-prompt="auto" touch-action="pan-y" loading="eager"
                  ref={(el: HTMLElement | null) => { if (el && !el.dataset.wired) { el.dataset.wired = "1"; if ((el as unknown as { loaded?: boolean }).loaded) setLoaded(true); el.addEventListener("load", () => setLoaded(true)); } }}
                  style={{ width: "100%", height: "100%", background: "transparent", ["--progress-bar-color" as string]: SAFFRON }} />
              ); })()}
              {!loaded && (
                <div className="pointer-events-none absolute inset-0 grid place-items-center">
                  <Image src={`/free-your-mind/images/${god.id}.webp`} alt="" width={360} height={360} className="h-auto w-44 rounded-2xl opacity-80" />
                  <p className="absolute bottom-5 rounded-full bg-black/60 px-4 py-1.5 text-sm text-white/80">{L("Loading the 3D model…", "3D मूर्ति लोड हो रही है…")}</p>
                </div>
              )}
            </div>
            <p className="border-t border-white/10 px-4 py-2 text-xs text-white/60">{L("Drag to turn · pinch or scroll to zoom. The 3D model is a large file, so it can take a moment.", "घुमाने के लिए खींचें · ज़ूम के लिए पिंच या स्क्रॉल करें। 3D मूर्ति बड़ी फ़ाइल है, इसलिए कुछ समय लग सकता है।")}{SHOWN_AS[cur.god] ? ` ${L(`Shown with the ${god.name} figure.`, `${god.nameHi} की मूर्ति के साथ दिखाया गया।`)}` : ""}</p>
          </div>

          <ul className="dl-tabs mt-4 !gap-x-4 [&_.dl-tab]:!text-sm [&_.dl-tab]:!py-2" aria-label={L("Choose a deity", "देवता चुनें")}>
            {MENUS.map((m) => (
              <li key={m.key}><button type="button" aria-pressed={m.key === mk} onClick={() => pickMenu(m.key)} className="dl-tab">{hi ? m.hi : m.en}</button></li>
            ))}
          </ul>

      <section id="songs" className="relative mt-6 scroll-mt-32" aria-labelledby="songs-h">
        <h2 id="songs-h" className="text-lg">{hi ? MENUS.find((m) => m.key === mk)?.hi : MENUS.find((m) => m.key === mk)?.en}: {L("songs", "गीत")} ({list.length})</h2>
        <p className="mt-1 max-w-2xl text-xs text-ivory/65">{L("Choose another deity above to see their chant and stories. Every item here has a recording.", "ऊपर दूसरा देवता चुनें तो उनका मंत्र और कथाएँ दिखेंगी। यहाँ हर चीज़ की रिकॉर्डिंग है।")}</p>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={L("Search these songs…", "इन गीतों में खोजें…")} aria-label={L("Search songs", "गीत खोजें")} className="mt-3 w-full max-w-md !rounded-full !border-white/20 !bg-white/5 !px-4 !py-1.5 !text-sm" />
        <p className="mt-2 text-xs text-ivory/65" aria-live="polite">{rows.length} {L("shown", "दिखाए गए")}</p>
        <ul className="mt-2 grid gap-2">
          {rows.map((x) => (
            <li key={x.id}><button type="button" onClick={() => playFromList(x)} aria-label={`${x.audio ? L("Play", "चलाएँ") : L("Read", "पढ़ें")}: ${x.title}`} className={`flex w-full items-center gap-3 rounded-xl border px-2.5 py-1.5 text-left ${now === x.id ? "border-[#e3b861] bg-white/10" : "border-white/10 bg-white/5 hover:bg-white/10"}`}>
              <span className="relative"><Cover song={x} size="sm" hi={hi} /><span aria-hidden className="absolute -bottom-1 -right-1 grid size-5 place-items-center rounded-full text-[9px] text-black" style={{ background: SAFFRON }}>{!x.audio ? "♪" : now === x.id && !paused ? "❚❚" : "▶"}</span></span>
              <span className="min-w-0"><span className="block truncate text-sm" lang={hi ? "hi" : "en"}>{hi ? x.titleHi : x.title}</span><span className="block truncate text-[11px] text-ivory/60">{hi ? x.godNameHi : x.godName} · {KIND[x.cat][hi ? 1 : 2]}{x.audio ? "" : ` · ${L("words only", "केवल शब्द")}`}</span></span>
            </button></li>
          ))}
        </ul>
      </section>
        </div>
      </div>
    </div>
  );
}
