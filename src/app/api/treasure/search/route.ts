import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import INDEX from "@/data/treasure-index.json";
import { iastToDeva } from "@/lib/indic";

type Chap = { t: string; v: string[]; tr?: Record<string, string[]> };
const fold = (s: string) => s.normalize("NFD").replace(/[̀-॒ͯ॑᪰-᫿]/g, "").toLowerCase();
const strip = (s: string) => s.replace(/[॒॑॓॔᳐-᳿]/g, "");
const clip = (s: string, at: number, n: number) => (at > 30 ? "…" : "") + s.slice(Math.max(0, at - 30), at + n + 60).replace(/\s+/g, " ") + "…";

/** Cross-text search: Devanagari, roman (IAST or plain) and English/Hindi translations. Reads the text files one at a time. */
export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 80);
  if (q.length < 2) return NextResponse.json({ q, hits: [], texts: [], scanned: 0 });
  const shelf = req.nextUrl.searchParams.get("shelf"), only = req.nextUrl.searchParams.get("id");
  const isDeva = /[ऀ-ॿ]/.test(q);
  const qFold = fold(q), qDeva = isDeva ? strip(q) : strip(iastToDeva(q.toLowerCase()));
  const pool = INDEX.filter((t) => (!shelf || t.shelf === shelf) && (!only || t.id === only));
  const texts = pool.filter((t) => fold(t.title).includes(qFold) || (t.sa && t.sa.includes(q))).slice(0, 12).map((t) => ({ id: t.id, title: t.title, shelf: t.shelf }));
  const hits: { id: string; title: string; c: number; v: number; ch: string; text: string; lang: string }[] = [];
  let scanned = 0;
  const dir = path.join(process.cwd(), "public", "treasure"), full = path.join(process.cwd(), "data", "treasure-full");
  for (const t of pool) {
    if (hits.length >= 90) break;
    let data: { chapters: Chap[] };
    try { data = JSON.parse(await readFile(path.join(full, `${t.id}.json`), "utf8").catch(() => readFile(path.join(dir, `${t.id}.json`), "utf8"))); } catch { continue; }
    scanned++;
    const iast = t.script === "iast", english = t.id === "samaveda-griffith";
    let per = 0;
    outer: for (let c = 0; c < data.chapters.length; c++) {
      const ch = data.chapters[c];
      for (let v = 0; v < ch.v.length; v++) {
        const line = ch.v[v];
        let at = -1, lang = "sa", text = line;
        if (iast) { at = fold(line).indexOf(qFold); }
        else if (!english) { const s = strip(line); at = s.indexOf(qDeva); text = s; }
        if (at < 0 && ch.tr) for (const [l, arr] of Object.entries(ch.tr)) { const x = arr[v]; if (!x) continue;
          const hit = l === "hi" ? strip(x).indexOf(qDeva) : x.toLowerCase().indexOf(q.toLowerCase());
          if (hit >= 0 && (l !== "hi" || isDeva || qDeva.length > 2)) { at = hit; lang = l; text = x; break; } }
        if (at >= 0) { hits.push({ id: t.id, title: t.title, c, v, ch: ch.t, text: clip(text, at, q.length), lang }); if (++per >= (only ? 40 : 4)) break outer; }
      }
    }
  }
  return NextResponse.json({ q, hits, texts, scanned });
}
