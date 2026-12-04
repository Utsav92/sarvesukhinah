/**
 * "More for you" suggestions, in the manner of a streaming service, beside the calendar's own picks:
 *  - similar: ceremonies a deep-learning language model places near today's calendar picks (src/data/ceremony-neighbours.json,
 *    made by scripts/build-recommender.mts)
 *  - rotation: every other ceremony takes its turn, so the whole catalogue is shown over time
 *  - because you looked at: near the ceremonies this visitor opened recently (a cookie on their own device)
 * Rites connected with death and ancestors are never offered here; only the calendar or the visitor's own search brings them up.
 */
import neighbours from "../data/ceremony-neighbours.json";

export type Item = { slug: string; title: string; category: string; categoryTitle: string };
export type Pick = { slug: string; why: string };
const near = neighbours as unknown as Record<string, [string, number][]>;

export const SEEN_COOKIE = "ps_seen";
export const sensitive = (slug: string, category = "") => category === "funeral" || /pitra|pitru|shraddha|tarpan|narayan-bali|antim|antyeshti|asthi/.test(slug);

/** Tied to one time of year: only the calendar's picks (or the visitor's own interest) should bring these up. */
export const seasonal = (slug: string, category = "") => category === "festival" || /jayanti|chaturthi|navratri|ghatasthapana|diwali|dhanteras|shivratri|janmashtami|janmotsav|chhath|akshaya|purnima|tulsi-vivah|ram-navami|sawan|shravan|vasant|sankrant|dussehra|holi|karwa|karva|teej|varalakshmi|mahalakshmi-vrat|ahoi|nirjala|savitri|govardhan|visarjan|sankashti|jagran|durga-puja/.test(slug);

/** A stable pseudo-random number in [0,1) for a string. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Nearest ceremonies to the seeds, best first; `jitter` reshuffles close matches from day to day. */
function nearest(seeds: string[], allowed: Map<string, Item>, taken: Set<string>, day: string, jitter: number) {
  const best = new Map<string, { slug: string; seed: string; score: number }>();
  seeds.forEach((seed, rank) => {
    for (const [slug, sim] of near[seed] ?? []) {
      if (!allowed.has(slug) || taken.has(slug)) continue;
      const score = sim * (1 - rank * 0.08) * (1 - jitter / 2 + jitter * hash(`${day}:${slug}`));
      if (score > (best.get(slug)?.score ?? 0)) best.set(slug, { slug, seed, score });
    }
  });
  return [...best.values()].sort((a, b) => b.score - a.score);
}

export function discover(day: string, items: Item[], calendar: string[], opts: { avoidBeginnings?: boolean } = {}): Pick[] {
  const all = new Map(items.map((i) => [i.slug, i]));
  const allowed = new Map(items.filter((i) => !sensitive(i.slug, i.category) && !seasonal(i.slug, i.category) && !(opts.avoidBeginnings && (i.category === "wedding" || i.category === "house"))).map((i) => [i.slug, i]));
  const taken = new Set(calendar), cats = new Set<string>(), picks: Pick[] = [];
  const take = (slug: string, why: string) => { picks.push({ slug, why }); taken.add(slug); cats.add(allowed.get(slug)!.category); };

  for (const c of nearest(calendar.filter((s) => !sensitive(s, all.get(s)?.category)), allowed, taken, day, 0.5)) {
    if (picks.length >= 2) break;
    if (!cats.has(allowed.get(c.slug)!.category)) take(c.slug, `Similar to ${all.get(c.seed)?.title ?? "today’s suggestion"}, suggested today`);
  }
  // two places move through the whole catalogue, two further each day
  const order = [...allowed.keys()].sort((a, b) => hash(a) - hash(b));
  const start = (Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000) * 2) % (order.length || 1);
  for (let i = 0; picks.length < 4 && i < order.length; i++) {
    const slug = order[(start + i) % order.length];
    if (!taken.has(slug)) take(slug, `Today’s discovery from ${allowed.get(slug)!.categoryTitle}`);
  }
  return picks;
}

export function becauseYouViewed(day: string, items: Item[], seen: string[], exclude: string[]): Pick[] {
  const all = new Map(items.map((i) => [i.slug, i]));
  const allowed = new Map(items.filter((i) => !sensitive(i.slug, i.category)).map((i) => [i.slug, i]));
  const seeds = seen.filter((s) => allowed.has(s)).slice(0, 5);
  return nearest(seeds, allowed, new Set([...exclude, ...seen]), day, 0.3).slice(0, 4).map((c) => ({ slug: c.slug, why: `Because you looked at ${all.get(c.seed)!.title}` }));
}
