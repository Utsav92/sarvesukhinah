// Fetches the Sanskrit of each text in src/data/library-texts.ts from Sanskrit Wikisource (CC BY-SA 4.0) into public/library/texts.json.
// Polite: one request every 1.2 s, retries with back-off, responses cached in .wiki-cache so a rerun carries on.
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { TEXTS } from "../src/data/library-texts";

const HOST = "https://sa.wikisource.org/w/api.php", CACHE = ".wiki-cache", LINES = 40;
mkdirSync(CACHE, { recursive: true });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function get(params: Record<string, string>) {
  const url = `${HOST}?${new URLSearchParams({ ...params, format: "json" })}`, file = `${CACHE}/ws-${createHash("sha1").update(url).digest("hex")}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  for (let i = 0; i < 6; i++) {
    await wait(1200 * (i + 1));
    const res = await fetch(url, { headers: { "User-Agent": "SarveSukhinah-library/1.0 (text import for a reading page)" } });
    if (res.ok) { const j = await res.json(); writeFileSync(file, JSON.stringify(j)); return j; }
  }
  return null;
}

const decode = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
const out: Record<string, { lines: string[]; total: number; page: string }> = {};
for (const t of TEXTS) {
  const d = await get({ action: "parse", page: t.page, prop: "text", redirects: "1", disableeditsection: "1" });
  const html: string | undefined = d?.parse?.text?.["*"];
  if (!html) { console.log("MISSING", t.id); continue; }
  const body = html.replace(/<(style|script|table)[\s\S]*?<\/\1>/g, "").replace(/<sup[\s\S]*?<\/sup>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|div|li|h\d)>/g, "\n");
  const lines = decode(body.replace(/<[^>]+>/g, ""))
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => /[ऀ-ॿ]/.test(l) && l.length > 2 && !/^(श्रेणी|अनुक्रमणिका|सम्पादित|पृष्ठ|विकिस्रोत)/.test(l));
  out[t.id] = { lines: lines.slice(0, LINES), total: lines.length, page: d.parse.title };
  console.log(t.id, lines.length);
}
writeFileSync("public/library/texts.json", JSON.stringify(out));
console.log("DONE", Object.keys(out).length, "of", TEXTS.length);
