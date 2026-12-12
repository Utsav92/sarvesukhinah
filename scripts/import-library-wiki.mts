/* eslint-disable @typescript-eslint/no-explicit-any -- Wikipedia API replies are read loosely, in this import script only */
// Collects open-licensed text and pictures for the Divine Library from Wikipedia and Wikimedia Commons.
// Run: npx tsx scripts/import-library-wiki.mts   (writes src/data/library-wiki.json and public/library/info.json)
// Responses are cached in .wiki-cache so a rerun after a rate limit carries on where it stopped.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { written, GROUPS, slug, type Group } from "../src/data/library";

const CACHE = ".wiki-cache";
mkdirSync(CACHE, { recursive: true });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function api(host: string, params: Record<string, string>): Promise<any> {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ format: "json", formatversion: "2", maxlag: "5", ...params })}`;
  const file = `${CACHE}/${createHash("sha1").update(url).digest("hex")}.json`;
  if (existsSync(file)) return JSON.parse(readFileSync(file, "utf8"));
  for (let attempt = 1; attempt <= 8; attempt++) {
    await wait(700);
    const res = await fetch(url, { headers: { "User-Agent": "LibraryImport/1.0" } });
    const body = res.ok ? await res.json().catch(() => null) : null;
    if (body && !body.error) { writeFileSync(file, JSON.stringify(body)); return body; }
    await wait(Math.max(Number(res.headers.get("retry-after") ?? 0) * 1000, attempt * 5000));
  }
  throw new Error(`Wikipedia kept refusing: ${url.slice(0, 120)}`);
}
const chunks = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, (i + 1) * n));
const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/sh/g, "s").replace(/[^a-z]/g, "");
const HINDU = /hindu|vedic|veda|purana|mahabharata|ramayana|sanskrit|deity|goddess|\bgod\b|sage|saint|nakshatra|krishna|shiva|vishnu|bhakti|yog|vedanta|tantr|asura|rakshasa|naga|apsara|dynasty|indus valley|harappa|mohenjo/i;

type Page = { title: string; text: string; img?: string; file?: string; qid?: string };

/** Introductions and free pictures for up to 20 titles at a time. Living people and disambiguation pages are left out. */
async function pages(titles: string[]): Promise<Map<string, Page>> {
  const found = new Map<string, Page>();
  for (const batch of chunks(titles, 20)) {
    const { query } = await api("en.wikipedia.org", {
      action: "query", redirects: "1", titles: batch.join("|"), prop: "extracts|pageimages|pageprops|categories",
      exintro: "1", explaintext: "1", exlimit: "20", piprop: "thumbnail|name", pithumbsize: "500", pilicense: "free", pilimit: "20",
      clcategories: "Category:Living people", cllimit: "50",
    });
    const hop = new Map<string, string>([...(query.normalized ?? []), ...(query.redirects ?? [])].map((r: any) => [r.from, r.to]));
    const byTitle = new Map<string, any>(query.pages.map((p: any) => [p.title, p]));
    for (const asked of batch) {
      let title = asked;
      for (let i = 0; i < 3 && hop.has(title); i++) title = hop.get(title)!;
      const p = byTitle.get(title);
      if (!p || p.missing || !p.extract || p.categories?.length || p.pageprops?.disambiguation !== undefined || !HINDU.test(p.extract) || /may refer to/.test(p.extract.slice(0, 200))) continue;
      found.set(asked, { title: p.title, text: p.extract, img: p.thumbnail?.source, file: p.pageimage, qid: p.pageprops?.wikibase_item });
    }
  }
  return found;
}

/** First sentences of an introduction, without pronunciation brackets. */
function shorten(text: string, max: number) {
  const clean = text.replace(/\s*\((?:[^()]|\([^()]*\))*\)/g, "").replace(/\s+/g, " ").trim();
  const sentences = clean.match(/.+?(?:[.!?](?=\s+[A-Z"'])|$)/g) ?? [clean];
  let out = "";
  for (const s of sentences) { if (out && out.length + s.length > max) break; out += s; }
  return out.trim();
}

const SUFFIX: Partial<Record<Group, string[]>> = {
  mahabharata: ["Mahabharata"], ramayana: ["Ramayana"], asura: ["Hinduism", "Mahabharata", "Ramayana"], rishis: ["sage", "Hinduism"], grahas: ["nakshatra", "Hinduism"],
  krishna: ["Hinduism", "Mahabharata"], kings: ["king", "Mahabharata", "Ramayana"], beings: ["Hinduism", "mythology"], vedic: ["Vedas", "Hinduism"],
};
const CATEGORIES: Partial<Record<Group, string[]>> = {
  vedic: ["Rigvedic deities", "Vedic gods"], devi: ["Forms of Parvati", "Hindu goddesses", "Shakti Pithas deities"], vishnu: ["Forms of Vishnu", "Avatars of Vishnu"],
  shaiva: ["Forms of Shiva"], puranic: ["Hindu gods"], grahas: ["Nakshatra", "Navagraha"], rishis: ["Rishis", "Sages in the Mahabharata", "Prajapatis"],
  asura: ["Asura", "Rakshasa", "Daityas", "Danavas"], beings: ["Nāgas", "Apsara", "Gandharvas", "Vahanas"], ramayana: ["Characters in the Ramayana"],
  mahabharata: ["Characters in the Mahabharata"], krishna: ["Gopis", "Yadava Kingdom"], kings: ["Solar dynasty", "Lunar dynasty"], folk: ["Regional Hindu gods", "Regional Hindu goddesses", "Hindu folk deities"],
  tantric: ["Mahavidyas", "Yoginis", "Tantric deities"], saints: ["Hindu saints", "Hindu philosophers and theologians", "Alvars", "Nayanars", "Marathi saints", "Hindu mystics"],
};
// how many cards the owner wants to see in each deck
const WANTED: Record<Group, number> = { supreme: 5, vedic: 76, devi: 68, vishnu: 39, shaiva: 48, puranic: 13, grahas: 48, rishis: 135, asura: 64, beings: 68, ramayana: 91, mahabharata: 97, krishna: 80, kings: 84, folk: 69, tantric: 18, saints: 136, cosmos: 6 };
const INDUS = ["Pashupati seal", "Priest-King (sculpture)", "Dancing Girl (prehistoric sculpture)", "Indus Valley Civilisation", "Mohenjo-daro", "Harappa"];

async function members(category: string): Promise<string[]> {
  const out: string[] = [];
  let cmcontinue = "";
  do {
    const body = await api("en.wikipedia.org", { action: "query", list: "categorymembers", cmtitle: `Category:${category}`, cmnamespace: "0", cmlimit: "500", ...(cmcontinue && { cmcontinue }) });
    out.push(...body.query.categorymembers.map((m: any) => m.title));
    cmcontinue = body.continue?.cmcontinue ?? "";
  } while (cmcontinue);
  return out.filter((t) => !/^(List|Lists) of|dynasty$|^Template|Kingdom$|\bfamily\b/i.test(t));
}

// Hand review of the results. Cards whose same-named article is about something else (a town, a river, another person):
const WRONG = new Set(["ganga", "soma", "apam-napat", "rishabha", "usha", "lalita", "tulsi", "savitri-devi", "narmada", "yamuna", "siddhi", "kusha", "uttara", "sarama", "madhu", "vatapi", "satyakama", "gautama", "nandini", "uluka", "mandhata", "svati", "kurukulla", "astika", "yajna"]);
// Pictures found for these cards show something else (Mitra: a Roman Mithras relief)
const NO_PICTURE = new Set(["mitra", "prithvi", "jaimini", "karkotaka"]);
// Imports that are topics, places, groups, duplicates, other religions or not suited to the library:
const NOT_CARDS = new Set(["Rigvedic deities", "Asura", "Deva", "Saraswati River", "Shiva in Buddhism", "Daikokuten", "Batara Guru", "Jyotirlinga", "Lingam", "Panchavimshatimurti", "Badhangarhi Temple",
  "Rishi", "Brahmarshi", "Rajarshi", "Vedic priesthood", "Shandilya Rishi Mandir", "Rishabhadeva", "Kalanos", "Dandamis", "Rakshasa", "Surasamharam", "Nāga", "Antaboga", "Apalala", "Bakunawa", "Dharaṇendra",
  "Dragon King", "Kham Chanot", "Mucilinda", "Naga Panchami", "Naga people", "Shwe Nabay", "Apsonsi", "Apsara", "Gandharva", "Gandharva marriage", "Pancasikha", "Nakshatra", "Nakshatra Van", "Nakshatravana",
  "Navagraha", "Navagraha Kritis", "Navagraha temples", "Navagraha temples in Tamil Nadu", "Upagraha", "Yoga-karakas", "Abhinandananatha", "Ajitanatha", "Chandraprabha", "Padmaprabha", "Pushpadanta",
  "Sambhavanatha", "Shitalanatha", "Shreyansanatha", "Sumatinatha", "Suparshvanatha", "Nabhi", "Pasenadi", "Rama in Jainism", "Gajapati Empire", "Eastern Chalukyas", "Bandhalgoti", "Yadav", "Haihaya",
  "Turvasu Druhyu and Anu dynasties", "Hindu sants", "Sita Ram Goel", "Samkhyakarika", "Naiyayika", "Alvars", "Nayanars", "Naalayira Divya Prabandham", "Amuktamalyada", "Chanakya", "Arabinda Ghosh",
  "Bhudev Mukhopadhyay", "Kaliprasanna Vidyaratna", "Jaideva Singh", "Karkuvel Ayyanar Temple", "Devakkoothu", "Malavazhiyattam", "Kaurava", "Kaunteya", "Madreya", "Ashtabharya", "Krishna in the Mahabharata",
  "Dewi Ratih", "Gopi", "Ashtasakhi", "Indus Valley Civilisation",
  // already in the library under another spelling
  "Vāc", "Kamalatmika", "Babhruvahana", "Bhurishravas", "Lomaharshana", "Banaasura", "Gautama Maharishi", "Mandhatri", "Satyakāma Jābāla", "Chaitanya Mahaprabhu", "Karuppannaswamy", "Muthappan", "Mahabali", "Venkateswara", "Lalita Sakhi", "Shukra"]);

async function main() {
  // 1. text and pictures for the cards written by hand: the article must be about the same name
  const match = new Map<string, Page>();
  const tries: ((name: string, g: Group) => string[])[] = [(n) => [n], (n, g) => (SUFFIX[g] ?? ["Hinduism"]).map((s) => `${n} (${s})`), (n) => [`${n} (deity)`, `${n} (goddess)`]];
  for (const make of tries) {
    const left = written.filter((f) => !match.has(f.id));
    const got = await pages(left.flatMap((f) => make(f.name, f.group)));
    for (const f of left) {
      const page = make(f.name, f.group).map((t) => got.get(t)).find((p) => p && plain(p.text.slice(0, 220)).includes(plain(f.name.split(" ")[0])));
      if (page) match.set(f.id, page);
    }
    console.log(`matched ${match.size}/${written.length}`);
  }
  for (const id of WRONG) match.delete(id);

  // 2. more cards from Wikipedia's own categories, up to the owner's numbers
  const usedTitles = new Set([...match.values()].map((p) => p.title));
  const usedNames = new Set(written.map((f) => plain(f.name)));
  const added: { id: string; name: string; group: Group; page: Page }[] = [];
  for (const group of Object.keys(GROUPS) as Group[]) {
    let room = WANTED[group] - written.filter((f) => f.group === group).length;
    const titles = group === "cosmos" ? INDUS : [...new Set((await Promise.all((CATEGORIES[group] ?? []).map(members))).flat())];
    if (room <= 0 || !titles.length) continue;
    const got = await pages(titles.filter((t) => !usedTitles.has(t)));
    for (const [, page] of got) {
      const name = page.title.replace(/\s*\(.*\)$/, "");
      if (room <= 0) break;
      if (usedTitles.has(page.title) || usedNames.has(plain(name)) || /^(List|Lists) of/.test(name)) continue;
      usedTitles.add(page.title); usedNames.add(plain(name));
      room--; // a rejected page still uses its place, so a rerun does not pull in unreviewed names
      if (NOT_CARDS.has(name) || /\b(Jain|Buddhis|Japanese|Filipino|Philippine|Burmese|Thai|Balinese|Javanese)/.test(page.text.slice(0, 220))) continue;
      added.push({ id: slug(name), name, group, page });
    }
    console.log(`${GROUPS[group].label}: +${added.filter((a) => a.group === group).length}`);
  }

  const all = [...written.map((f) => ({ id: f.id, page: match.get(f.id) })), ...added.map((a) => ({ id: a.id, page: a.page }))];

  // 2b. cards whose article has no lead picture: Wikidata's picture, else one in the article named after the figure
  const USABLE = /\.(jpe?g|png)$/i, NOT_A_PORTRAIT = /map|logo|flag|icon|symbol|diagram|chart|script|inscription|temple|mandir|kovil|gopuram/i;
  const bare = () => all.filter((c) => c.page && !c.page.file);
  for (const batch of chunks([...new Set(bare().flatMap((c) => c.page!.qid ?? []))], 50)) {
    const body = await api("www.wikidata.org", { action: "wbgetentities", ids: batch.join("|"), props: "claims" });
    for (const c of bare()) {
      const file: string | undefined = body.entities[c.page!.qid ?? ""]?.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
      if (file && USABLE.test(file)) { c.page!.file = file; c.page!.img = undefined; }
    }
  }
  console.log(`after Wikidata pictures: ${bare().length} without`);
  for (const batch of chunks([...new Set(bare().map((c) => c.page!.title))], 20)) {
    const found = new Map<string, string[]>();
    let more: Record<string, string> = {};
    do {
      const body: any = await api("en.wikipedia.org", { action: "query", titles: batch.join("|"), prop: "images", imlimit: "500", ...more });
      for (const p of body.query.pages) found.set(p.title, [...(found.get(p.title) ?? []), ...(p.images ?? []).map((i: any) => i.title.replace(/^File:/, ""))]);
      more = body.continue ?? {};
    } while (more.imcontinue);
    for (const c of bare()) {
      const name = plain(c.page!.title.replace(/\s*\(.*\)$/, "").split(" ")[0]);
      const file = name.length > 3 ? found.get(c.page!.title)?.find((x) => USABLE.test(x) && !NOT_A_PORTRAIT.test(x) && plain(x).includes(name)) : undefined;
      if (file) { c.page!.file = file; c.page!.img = undefined; }
    }
  }
  console.log(`after article pictures: ${bare().length} without`);

  // 3. who made each picture and under what licence; pictures without a free licence are dropped
  const files = [...new Set(all.flatMap((c) => c.page?.file ?? []))];
  const credit = new Map<string, { by: string; licence: string; page: string }>();
  const thumbs = new Map<string, string>();
  for (const batch of chunks(files, 40)) {
    const { query } = await api("commons.wikimedia.org", { action: "query", titles: batch.map((f) => `File:${f}`).join("|"), prop: "imageinfo", iiprop: "extmetadata|url", iiurlwidth: "500", iiextmetadatafilter: "Artist|LicenseShortName" });
    for (const p of query.pages) {
      const info = p.imageinfo?.[0];
      const licence: string = info?.extmetadata?.LicenseShortName?.value ?? "";
      if (!/^(cc|public domain|pd|attribution|gfdl|godl)/i.test(licence)) continue;
      const by = String(info.extmetadata.Artist?.value ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (info.thumburl) thumbs.set(p.title.replace(/^File:/, "").replace(/ /g, "_"), info.thumburl);
      credit.set(p.title.replace(/^File:/, "").replace(/ /g, "_"), { by: by || "Wikimedia Commons", licence, page: info.descriptionurl });
    }
  }

  // 4. Hindi spelling of the new names
  const hindi = new Map<string, string>();
  for (const batch of chunks(added.flatMap((a) => a.page.qid ?? []), 50)) {
    const body = await api("www.wikidata.org", { action: "wbgetentities", ids: batch.join("|"), props: "labels", languages: "hi|sa" });
    for (const [id, e] of Object.entries<any>(body.entities)) hindi.set(id, e.labels?.sa?.value ?? e.labels?.hi?.value ?? "");
  }

  const info: Record<string, object> = {};
  const images: Record<string, string> = {};
  for (const { id, page } of all) {
    if (!page) continue;
    const c = page.file ? credit.get(page.file.replace(/ /g, "_")) : undefined;
    // the "?utm_..." tail is tracking only
    const src = page.img ?? (page.file ? thumbs.get(page.file.replace(/ /g, "_")) : undefined) ?? "";
    const img = c && /^https:\/\/(upload|thumb)\.wikimedia\.org\/wikipedia\/commons\//.test(src) ? src.split("?")[0] : undefined;
    if (img && !NO_PICTURE.has(id)) images[id] = img;
    info[id] = { title: page.title, text: shorten(page.text, 900), ...(img && { credit: c }) };
  }

  // 5. a new card is joined to the figures its own introduction names
  const VAGUE = new Set(["jaya", "kala", "rati", "nila", "soma", "vach", "tara", "nara", "danu", "amba", "hamsa", "yajna", "mula", "magha", "hasta", "chitra", "ananta", "simha", "uttama", "guha", "kratu", "mitra", "bhaga", "ketu"]);
  const known = written.filter((f) => f.name.length > 3 && !VAGUE.has(f.id)).map((f) => ({ id: f.id, re: new RegExp(`\\b${f.name}\\b`) }));
  const cards = added.map((a) => ({
    id: a.id, name: a.name, group: a.group, deva: a.page.qid ? hindi.get(a.page.qid) ?? "" : "", about: shorten(a.page.text, 150).slice(0, 220),
    links: known.filter((k) => k.id !== a.id && k.re.test(a.page.text)).slice(0, 4).map((k) => k.id),
  }));

  // 6. family and teachers from Wikidata (free to reuse). An article shared by two cards is left out.
  const ids = new Map<string, string[]>();
  for (const { id, page } of all) if (page?.qid) ids.set(page.qid, [...(ids.get(page.qid) ?? []), id]);
  const one = (qid?: string) => (qid && ids.get(qid)?.length === 1 ? ids.get(qid)![0] : undefined);
  const relations = new Set<string>(), female: string[] = [], male: string[] = [];
  for (const batch of chunks([...ids.keys()].filter((q) => one(q)), 50)) {
    const body = await api("www.wikidata.org", { action: "wbgetentities", ids: batch.join("|"), props: "claims" });
    for (const [qid, e] of Object.entries<any>(body.entities)) {
      const id = one(qid)!;
      const values = (p: string): string[] => (e.claims?.[p] ?? []).flatMap((c: any) => (c.rank !== "deprecated" ? c.mainsnak?.datavalue?.value?.id ?? [] : []));
      const sex = values("P21")[0];
      if (sex === "Q6581072") female.push(id);
      if (sex === "Q6581097") male.push(id);
      const add = (list: string[], make: (other: string) => [string, string, string]) => {
        for (const q of list) { const other = one(q); if (other && other !== id) relations.add(make(other).join(" ")); }
      };
      add(values("P22"), (o) => [o, "father", id]);
      add(values("P25"), (o) => [o, "mother", id]);
      add(values("P40"), (o) => [id, "parent", o]);
      add(values("P26"), (o) => [...[id, o].sort().slice(0, 1), "spouse", [id, o].sort()[1]] as [string, string, string]);
      add(values("P3373"), (o) => [...[id, o].sort().slice(0, 1), "sibling", [id, o].sort()[1]] as [string, string, string]);
      add(values("P1066"), (o) => [id, "disciple", o]);
      add(values("P802"), (o) => [id, "guru", o]);
    }
  }
  console.log(`wikidata relations ${relations.size}`);

  mkdirSync("public/library", { recursive: true });
  writeFileSync("src/data/library-wiki.json", JSON.stringify({ cards, images, female, male, relations: [...relations].map((r) => r.split(" ")) }));
  writeFileSync("public/library/info.json", JSON.stringify(info));
  console.log(`DONE written=${written.length} added=${cards.length} total=${written.length + cards.length} withArticle=${Object.keys(info).length} withPicture=${Object.keys(images).length}`);
}
main();
