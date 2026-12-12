// Finds a freely licensed picture for each Vision of the Ages record, from the Wikipedia article it cites:
// article -> Wikidata item -> image (P18) -> Wikimedia Commons file with its licence and author. Only CC, GFDL and public-domain files are kept.
import { readFileSync, writeFileSync } from "node:fs";
const [, , inFile, outFile] = process.argv;
const events = JSON.parse(readFileSync(inFile, "utf8"));
const UA = { "User-Agent": "VisionOfAgesImages/1.0 (open-licensed image lookup for a reading site)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function api(base, params) {
  const url = `${base}?${new URLSearchParams({ format: "json", origin: "*", ...params })}`;
  for (let i = 0; i < 6; i++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r.json();
    if (r.status === 429 || r.status >= 500) { await sleep(4000 * (i + 1)); continue; }
    throw new Error(`${r.status} ${url}`);
  }
  throw new Error("too many retries");
}
const chunks = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
const titles = [...new Set(events.flatMap((e) => e.t))];
const WP = "https://en.wikipedia.org/w/api.php", WD = "https://www.wikidata.org/w/api.php", CM = "https://commons.wikimedia.org/w/api.php";

const qid = {}; // requested title -> wikidata id
for (const c of chunks(titles, 40)) {
  const d = await api(WP, { action: "query", prop: "pageprops", ppprop: "wikibase_item", redirects: "1", titles: c.join("|") });
  const norm = Object.fromEntries((d.query.normalized ?? []).map((n) => [n.to, n.from])), red = Object.fromEntries((d.query.redirects ?? []).map((n) => [n.to, n.from]));
  for (const p of Object.values(d.query.pages)) {
    const id = p.pageprops?.wikibase_item; if (!id) continue;
    let t = p.title; t = red[t] ?? t; t = norm[t] ?? t; qid[t.replace(/ /g, "_")] = id; qid[p.title.replace(/ /g, "_")] = id;
  }
  await sleep(1200);
}
const file = {}; // wikidata id -> commons file name
for (const c of chunks([...new Set(Object.values(qid))], 40)) {
  const d = await api(WD, { action: "wbgetentities", ids: c.join("|"), props: "claims" });
  for (const [id, ent] of Object.entries(d.entities ?? {})) { const v = ent.claims?.P18?.[0]?.mainsnak?.datavalue?.value; if (v) file[id] = v; }
  await sleep(1200);
}
const info = {}; // commons file -> licence + author
const files = [...new Set(Object.values(file))];
const strip = (h) => (h ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
for (const c of chunks(files, 30)) {
  const d = await api(CM, { action: "query", prop: "imageinfo", iiprop: "extmetadata|url", iiurlwidth: "720", titles: c.map((f) => "File:" + f).join("|") });
  for (const p of Object.values(d.query?.pages ?? {})) {
    const ii = p.imageinfo?.[0]; if (!ii) continue; const m = ii.extmetadata ?? {};
    const lic = strip(m.LicenseShortName?.value);
    if (!/^(CC[ -]|Public domain|PD|GFDL)/i.test(lic) || /non-free|fair use|NC|ND/i.test(lic)) continue;
    info[p.title.replace(/^File:/, "").replace(/ /g, "_")] = { thumb: ii.thumburl, page: ii.descriptionurl, licence: lic, author: strip(m.Artist?.value).slice(0, 80) || "Wikimedia Commons contributor" };
  }
  await sleep(1200);
}
const out = {}; let n = 0;
for (const e of events) {
  for (const t of e.t) {
    const id = qid[t], f = id && file[id], i = f && info[f.replace(/ /g, "_")];
    if (i) { out[e.id] = { ...i, article: t.replace(/_/g, " ") }; n++; break; }
  }
}
writeFileSync(outFile, JSON.stringify(out));
console.log(`${n} of ${events.length} records have a free picture; ${files.length} files, ${Object.keys(info).length} accepted`);
