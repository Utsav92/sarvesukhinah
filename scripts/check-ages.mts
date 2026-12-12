// Dev check for Vision of the Ages: duplicate ids, near-duplicate titles, and broken Wikipedia links (pass --links).
import { EVENTS } from "../src/data/ages-all";
const ids = EVENTS.map((x) => x.id);
const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
console.log(`records ${EVENTS.length}; duplicate ids: ${dup.join(", ") || "none"}`);
const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\b(the|of|and|a|in|at|to)\b/g, "").replace(/\s+/g, " ").trim();
const seen = new Map<string, string>();
for (const x of EVENTS) { const k = norm(x.title); if (seen.has(k)) console.log(`same title: ${x.title}`); seen.set(k, x.title); }
const bySrc = new Map<string, string[]>();
for (const x of EVENTS) if (x.sources[0]) bySrc.set(x.sources[0][1], [...(bySrc.get(x.sources[0][1]) ?? []), x.title]);
for (const [u, t] of bySrc) if (t.length > 1) console.log(`same first source ${u.split("/wiki/")[1]}: ${t.join(" | ")}`);
if (process.argv.includes("--links")) {
  // one Wikipedia API call checks up to 50 pages; pages found once are remembered so later runs only check new ones
  const { existsSync, readFileSync, writeFileSync } = await import("node:fs");
  const cacheFile = process.env.LINK_CACHE ?? "/tmp/ages-links-ok.json";
  const ok = new Set<string>(existsSync(cacheFile) ? JSON.parse(readFileSync(cacheFile, "utf8")) : []);
  const titles = [...new Set(EVENTS.flatMap((x) => x.sources.map((s) => decodeURIComponent(s[1].split("/wiki/")[1]).replace(/_/g, " "))))].filter((t) => !ok.has(t));
  let bad = 0;
  for (let i = 0; i < titles.length; i += 50) {
    const chunk = titles.slice(i, i + 50);
    let j: { query: { pages: Record<string, { title: string; missing?: string }>; redirects?: { from: string; to: string }[]; normalized?: { from: string; to: string }[] } } | null = null;
    for (let tries = 0; tries < 6 && !j; tries++) {
      await new Promise((res) => setTimeout(res, tries ? 20000 : 3000));
      const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&titles=${encodeURIComponent(chunk.join("|"))}`, { headers: { "user-agent": "ages-link-check/1.0" } });
      try { j = JSON.parse(await r.text()); } catch { /* rate limited: wait and retry */ }
    }
    if (!j) { console.log("gave up on a chunk (rate limited)"); continue; }
    const missing = new Set(Object.values(j.query.pages).filter((p) => "missing" in p).map((p) => p.title));
    const via = new Map<string, string>([...(j.query.normalized ?? []), ...(j.query.redirects ?? [])].map((x) => [x.from, x.to]));
    for (const t of chunk) { let f = t; for (let k = 0; k < 3 && via.has(f); k++) f = via.get(f)!; if (missing.has(f)) { bad++; console.log(`missing page: ${t}`); } else ok.add(t); }
    writeFileSync(cacheFile, JSON.stringify([...ok]));
  }
  console.log(`checked ${titles.length} new pages, ${bad} missing`);
}
