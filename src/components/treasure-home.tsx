"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import INDEX from "@/data/treasure-index.json";
import { picsFor, SHELF_SHORT, type Img } from "@/data/treasure-pics";
import { SHELVES } from "@/components/treasure";

const n = (x: number) => x.toLocaleString("en-US");
type T = (typeof INDEX)[number];
function Pic({ img, className }: { img?: Img; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return img ? <img src={img.thumb} alt={img.title} loading="lazy" referrerPolicy="no-referrer" className={`${className} object-cover`} /> : <span aria-hidden="true" className={`${className} bg-white/10`} />;
}

/** The Treasure's front page: ten shelves in one line, an iPod-style player for the texts, and a picture grid. */
export function TreasureHome() {
  const router = useRouter();
  const [shelf, setShelf] = useState("");
  const [idx, setIdx] = useState(0), [menu, setMenu] = useState(false), [mi, setMi] = useState(0), [spin, setSpin] = useState(0), [more, setMore] = useState<Record<string, number>>({}), [q, setQ] = useState("");
  const list = useMemo(() => INDEX.filter((t) => !shelf || t.shelf === shelf), [shelf]);
  const menus = useMemo<[string, string, number][]>(() => [["", "All texts", INDEX.length], ...SHELVES.map((s): [string, string, number] => [s, s, INDEX.filter((t) => t.shelf === s).length])], []);
  const st = useRef({ menu, n: list.length, m: menus.length });
  useEffect(() => { st.current = { menu, n: list.length, m: menus.length }; });
  const step = useCallback((d: number) => {
    const { menu: inMenu, n: len, m } = st.current;
    setSpin((a) => a + d * 24);
    if (inMenu) setMi((i) => Math.min(m - 1, Math.max(0, i + d)));
    else if (len) setIdx((i) => (i + d + len * 100) % len);
    try { navigator.vibrate?.(4); } catch { /* not supported */ }
  }, []);
  const strip = useRef<HTMLElement>(null);
  const wheel = useRef<HTMLDivElement>(null), drag = useRef<{ last: number; acc: number } | null>(null), hover = useRef<{ last: number; acc: number } | null>(null);
  const angle = (e: React.PointerEvent) => { const r = wheel.current!.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
  useEffect(() => {
    const el = wheel.current; if (!el) return;
    let acc = 0;
    const on = (e: WheelEvent) => { e.preventDefault(); acc += e.deltaY; while (Math.abs(acc) >= 40) { step(acc > 0 ? 1 : -1); acc -= Math.sign(acc) * 40; } };
    el.addEventListener("wheel", on, { passive: false });
    return () => el.removeEventListener("wheel", on);
  }, [step]);
  const pickShelf = (s: string) => { setShelf(s); setIdx(0); setMenu(false); };
  const t: T | undefined = list[idx];
  const choose = () => { if (menu) { pickShelf(menus[mi][0]); return; } if (t) router.push(`/library/treasure/${t.id}`); };
  const shuffle = () => { setMenu(false); if (list.length) setIdx(Math.floor(Math.random() * list.length)); setSpin((a) => a + 360); };
  const toMenu = () => setMenu((m) => { if (!m) setMi(Math.max(0, menus.findIndex((d) => d[0] === shelf))); return !m; });
  const label = "font-semibold tracking-wide text-[#6b6b70]";
  const totals = { texts: INDEX.length, chapters: INDEX.reduce((a, x) => a + x.chapters, 0), verses: INDEX.reduce((a, x) => a + x.verses, 0) };
  const shown = INDEX.filter((x) => !shelf || x.shelf === shelf).filter((x) => !q.trim() || `${x.title} ${x.sa}`.toLowerCase().includes(q.trim().toLowerCase()));
  const pic = t ? picsFor(t.id, t.shelf)[0] : undefined;
  return (
    <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6">
      <div className="mb-6 flex items-center gap-1.5">
        <button type="button" onClick={() => strip.current?.scrollBy({ left: -240, behavior: "smooth" })} aria-label="Scroll shelves left" className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-black/30 text-ivory/85">‹</button>
        <nav ref={strip} aria-label="Shelves" className="flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto scroll-smooth py-1 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
          {SHELVES.map((s) => {
            const c = INDEX.filter((x) => x.shelf === s).length;
            return (
              <button key={s} type="button" aria-pressed={shelf === s} onClick={() => pickShelf(shelf === s ? "" : s)} className={`flex shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-sm ${shelf === s ? "border-[#c79a46] bg-[#c79a46]/20 text-[#e3b861]" : "border-white/15 bg-black/30 text-ivory/85 hover:border-[#c79a46]/70"}`}>
                <span className="font-semibold">{SHELF_SHORT[s]}</span><span className="text-[11px] text-ivory/60">{c}</span>
              </button>
            );
          })}
        </nav>
        <button type="button" onClick={() => strip.current?.scrollBy({ left: 240, behavior: "smooth" })} aria-label="Scroll shelves right" className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 bg-black/30 text-ivory/85">›</button>
      </div>
      <p className="mb-6 text-center text-sm text-ivory/75">{totals.texts} texts · {n(totals.chapters)} chapters · {n(totals.verses)} verses and passages loaded so far. The shelves are filled in stages.</p>
      <form onSubmit={(e) => { e.preventDefault(); if (q.trim().length > 1) router.push(`/library/treasure/search?q=${encodeURIComponent(q.trim())}`); }} className="mx-auto mb-10 flex max-w-xl gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search every text: agni, अग्नि, karma, yoga…" aria-label="Search all texts" className="min-w-0 flex-1 !rounded-full !border-white/20 !bg-white/5 px-5 py-2" />
        <button type="submit" className="rounded-full border border-[#c79a46] px-5 py-2 text-[#e3b861]">Search all texts</button>
      </form>

      <div className="flex flex-col items-center">
        <div className="w-full max-w-[22rem] rounded-[2.2rem] border border-white/60 p-5 shadow-[0_30px_80px_rgba(0,0,0,0.6),inset_0_2px_3px_rgba(255,255,255,0.9),inset_0_-3px_6px_rgba(0,0,0,0.18)]" style={{ background: "linear-gradient(160deg,#f3f3f5 0%,#d4d5da 55%,#bfc0c7 100%)" }}>
          <div className="overflow-hidden rounded-xl border-[3px] border-[#8b8c93] bg-[#0d1117] shadow-[inset_0_0_14px_rgba(0,0,0,0.9)]" aria-live="polite">
            <div className="flex items-center justify-between border-b border-white/15 bg-gradient-to-b from-[#3a4358] to-[#1c2231] px-3 py-1 text-[11px] font-semibold text-white">
              <span className="truncate">{menu ? "Shelves" : shelf || "All texts"}</span>
              <span aria-hidden="true">{menu ? `${mi + 1}/${menus.length}` : list.length ? `${idx + 1}/${list.length}` : "0/0"}</span>
            </div>
            {menu ? (
              <ul className="h-[15.5rem] overflow-hidden py-1 text-sm" role="listbox" aria-label="Shelves">
                {menus.map(([key, name, c], i) => Math.abs(i - mi) <= 6 && (
                  <li key={name} role="option" aria-selected={i === mi} className={`flex items-center gap-2 px-3 py-[5px] ${i === mi ? "bg-[#2f6fd6] text-white" : "text-white/85"}`}><span className="truncate">{name}</span><span className="ml-auto text-xs opacity-70">{c}</span></li>
                ))}
              </ul>
            ) : t ? (
              <div key={t.id} className="h-[15.5rem] p-3 text-white">
                <div className="flex gap-3">
                  <Pic img={pic} className="size-24 shrink-0 rounded-lg" />
                  <div className="min-w-0">
                    <p className="font-serif text-lg font-semibold leading-tight">{t.title}</p>
                    {t.sa && <p lang="sa" className="mt-0.5 text-sm text-white/70">{t.sa}</p>}
                    <p className="mt-1.5 inline-block rounded-full bg-white/10 px-2 py-0.5 text-[11px]">{t.shelf}</p>
                  </div>
                </div>
                <p className="mt-3 line-clamp-4 text-[13px] leading-snug text-white/80">{t.note}</p>
                <p className="mt-1 text-[11px] text-white/55">{n(t.chapters)} {t.unit}s · {n(t.verses)} verses{t.tr ? " · translations" : ""}</p>
                {pic?.page && <p className="text-[10px] text-white/40">Picture: Wikimedia Commons, {pic.licence}</p>}
              </div>
            ) : <p className="h-[15.5rem] p-4 text-sm text-white/70">Nothing on this shelf yet.</p>}
          </div>
          <div ref={wheel} role="slider" tabIndex={0} aria-label="Click wheel. Turn it to move through the texts." aria-valuemin={1} aria-valuemax={menu ? menus.length : Math.max(1, list.length)} aria-valuenow={menu ? mi + 1 : idx + 1} aria-valuetext={menu ? menus[mi][1] : t?.title}
            onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); step(1); } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); step(-1); } else if (e.key === "PageDown") { e.preventDefault(); step(10); } else if (e.key === "PageUp") { e.preventDefault(); step(-10); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(); } else if (e.key === "Escape") setMenu(false); }}
            onPointerDown={(e) => { if ((e.target as HTMLElement).closest("button")) return; wheel.current!.setPointerCapture(e.pointerId); drag.current = { last: angle(e), acc: 0 }; }}
            onPointerMove={(e) => {
              const over = (e.target as HTMLElement).closest("button");
              if (!drag.current) {
                if (e.pointerType !== "mouse" || over) { drag.current = null; hover.current = null; return; }
                if (!hover.current) { hover.current = { last: angle(e), acc: 0 }; return; }
              }
              const d = drag.current ?? hover.current!; const a = angle(e); let delta = a - d.last; if (delta > 180) delta -= 360; if (delta < -180) delta += 360; d.last = a; d.acc += delta; while (Math.abs(d.acc) >= 24) { step(d.acc > 0 ? 1 : -1); d.acc -= Math.sign(d.acc) * 24; } }}
            onPointerLeave={() => { hover.current = null; }}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
            className="relative mx-auto mt-6 aspect-square w-[15rem] touch-none select-none rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[#2f6fd6]/60" style={{ background: "radial-gradient(circle at 35% 30%,#ffffff,#e4e5ea 60%,#cfd0d6)", boxShadow: "inset 0 2px 4px rgba(255,255,255,0.9), inset 0 -4px 8px rgba(0,0,0,0.18), 0 2px 6px rgba(0,0,0,0.3)" }}>
            <span aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-full transition-transform duration-150" style={{ transform: `rotate(${spin}deg)`, background: "conic-gradient(from 0deg, rgba(0,0,0,0.07), rgba(255,255,255,0) 12%, rgba(0,0,0,0.07) 25%, rgba(255,255,255,0) 37%, rgba(0,0,0,0.07) 50%, rgba(255,255,255,0) 62%, rgba(0,0,0,0.07) 75%, rgba(255,255,255,0) 87%, rgba(0,0,0,0.07))" }} />
            <button type="button" onClick={toMenu} className={`absolute left-1/2 top-3 -translate-x-1/2 px-3 py-2 text-xs ${label}`} aria-pressed={menu}>MENU</button>
            <button type="button" onClick={() => step(-10)} className={`absolute left-3 top-1/2 -translate-y-1/2 px-2 py-3 text-base ${label}`} aria-label="Back ten texts">⏮</button>
            <button type="button" onClick={() => step(10)} className={`absolute right-3 top-1/2 -translate-y-1/2 px-2 py-3 text-base ${label}`} aria-label="Forward ten texts">⏭</button>
            <button type="button" onClick={shuffle} className={`absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-2 text-base ${label}`} aria-label="Shuffle: jump to a random text">⤮</button>
            <button type="button" onClick={choose} aria-label={menu ? "Choose this shelf" : "Read this text"} className="absolute left-1/2 top-1/2 size-[5.2rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 active:scale-95" style={{ background: "radial-gradient(circle at 35% 30%,#fafafa,#d9dae0)", boxShadow: "inset 0 2px 3px rgba(255,255,255,0.9), inset 0 -3px 5px rgba(0,0,0,0.15), 0 1px 3px rgba(0,0,0,0.3)" }} />
          </div>
        </div>
        <p className="mt-6 max-w-sm text-center text-sm text-ivory/65">Turn the wheel with your finger, or just move your mouse round it, scroll over it, or use the arrow keys. MENU picks a shelf, ⤮ shuffles, and the centre opens the text.</p>
      </div>

      <div className="mt-10 space-y-10">
        {(shelf ? [shelf] : SHELVES).map((sh) => {
          const items = shown.filter((x) => x.shelf === sh);
          return (
            <div key={sh}>
              <h2 className="text-2xl">{sh} <span className="text-base text-ivory/60">· {items.length ? `${n(items.length)} texts` : "coming"}</span></h2>
              {items.length === 0 && <p className="mt-2 text-sm text-ivory/65">Nothing has been added to this shelf yet.</p>}
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {items.slice(0, more[sh] ?? 10).map((x) => (
                  <li key={x.id}><Link href={`/library/treasure/${x.id}`} className="block h-full overflow-hidden rounded-2xl border border-[#c79a46]/40 bg-black/40 hover:border-[#c79a46]">
                    <Pic img={picsFor(x.id, x.shelf)[0]} className="aspect-[4/3] w-full" />
                    <span className="block p-3"><span className="block text-sm font-semibold leading-tight">{x.title}</span><span className="mt-1 block text-xs text-ivory/65">{n(x.chapters)} {x.unit}s · {n(x.verses)} verses</span></span>
                  </Link></li>
                ))}
              </ul>
              {items.length > (more[sh] ?? 10) && <button type="button" onClick={() => setMore({ ...more, [sh]: (more[sh] ?? 10) + 40 })} className="mt-4 rounded-full border border-white/25 px-4 py-2 text-sm">Show more {sh.toLowerCase()} ({n(items.length - (more[sh] ?? 10))} left)</button>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
