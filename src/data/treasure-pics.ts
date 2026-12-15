// Pictures for shelves, texts and chapters. All are Wikimedia Commons files with a recorded licence (src/data/treasure-images.json).
import IMAGES from "@/data/treasure-images.json";
import POOLS from "@/data/treasure-pools.json";
import { IMAGES as CARD } from "@/data/library";
import { linksFor } from "@/data/treasure-links";
export type Img = { title: string; thumb: string; page: string; creator: string; credit: string; licence: string; date: string };
const imgs = IMAGES as Record<string, Img[]>;
export const SHELF_SHORT: Record<string, string> = { "Vedas": "Vedas", "Upanishads": "Upanishads", "Epics and Gitas": "Epics", "Puranas": "Puranas", "Hymns and stotras": "Hymns", "Saints and regional classics": "Saints", "Philosophy and yoga": "Philosophy", "Dharma and rituals": "Dharma", "Science and arts": "Sciences", "Poetry and story": "Poetry" };
const SHELF_SRC: Record<string, [string, number]> = { "Vedas": ["rigveda", 2], "Upanishads": ["upanishad-isha", 5], "Epics and Gitas": ["valmiki-ramayana", 5], "Puranas": ["bhagavatapurana", 0], "Hymns and stotras": ["devimahatmya", 0], "Saints and regional classics": ["gitagovinda", 1], "Philosophy and yoga": ["patanjalayogasastra", 3], "Dharma and rituals": ["manusmrti", 0], "Science and arts": ["susrutasamhita", 1], "Poetry and story": ["meghaduta", 0] };
export function shelfPic(shelf: string): Img | undefined { const s = SHELF_SRC[shelf]; return s ? imgs[s[0]]?.[s[1]] ?? imgs[s[0]]?.[0] : undefined; }
const pools = POOLS as Record<string, Img[]>;
const hash = (x: string) => [...x].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const memo = new Map<string, Img[]>();
/**
 * Pictures for one text, most specific first: its own manuscripts, then the Deck pictures of the figures it is about, then a pool of
 * manuscripts and paintings for its shelf, started at a different place for each text so neighbouring texts and chapters differ.
 */
export function picsFor(id: string, shelf: string): Img[] {
  const hit = memo.get(id); if (hit) return hit;
  const own = imgs[id] ?? (id.startsWith("upanishad-") ? imgs["upanishad-isha"] : undefined) ?? [];
  const cards: Img[] = (linksFor(id)?.cards ?? []).flatMap((c) => CARD[c.id] ? [{ title: c.name, thumb: CARD[c.id], page: "", creator: "", credit: "", licence: "", date: "" }] : []);
  const pool = pools[shelf] ?? [], off = pool.length ? hash(id) % pool.length : 0;
  const rot = [...pool.slice(off), ...pool.slice(0, off)];
  const seen = new Set<string>(), out: Img[] = [];
  for (const m of [...own, ...cards, ...rot]) if (!seen.has(m.thumb)) { seen.add(m.thumb); out.push(m); }
  if (!out.length) { const f = shelfPic(shelf); if (f) out.push(f); }
  memo.set(id, out); return out;
}
