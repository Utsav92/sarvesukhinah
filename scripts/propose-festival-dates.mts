// Computes PROPOSED festival dates (next three years) from the panchang engine and writes
// data/festival-proposals.json and docs/FESTIVAL_DATES_PROPOSED.md. These are proposals only: a low-precision astronomical
// calculation with simple rules. An admin must check each against an official panchang before confirming it.
import { writeFileSync } from "node:fs";
import { tithiNumber, nakshatra, solarRashi, istAt, addDays, weekday, lunarMonth, previousNewMoon } from "../src/lib/panchang";

type Rule = { slug: string; name: string; rule: string; window: [string, string]; match: (day: string, ctx: { diwali?: string }) => boolean };
const T = (day: string, h: number, m = 0) => tithiNumber(istAt(day, h, m));
/** Is the tithi `t` running at any of these India-time hours (a ceremony window, not one instant)? */
const anyT = (day: string, hours: number[], t: number) => hours.some((h) => T(day, Math.floor(h), Math.round((h % 1) * 60)) === t);
/** An adhika (extra) lunar month has no solar sankranti inside it: both its new moons fall in the same sidereal sign. Festivals belong to the regular (nija) month. */
const adhikaCache = new Map<string, boolean>();
function isAdhika(day: string) {
  const nm0 = previousNewMoon(istAt(day, 12)), key = nm0.toISOString().slice(0, 10);
  if (!adhikaCache.has(key)) { const nm1 = previousNewMoon(new Date(nm0.getTime() + 32 * 86_400_000)); adhikaCache.set(key, solarRashi(nm0) === solarRashi(nm1)); }
  return adhikaCache.get(key)!;
}
/** The amanta lunar month the day belongs to, only when it is a regular (not adhika) month. */
const M = (day: string, name: string, h = 12) => lunarMonth(istAt(day, h)) === name && !isAdhika(day);
const sankranti = (day: string) => solarRashi(istAt(day, 18)) === 9 && solarRashi(istAt(addDays(day, -1), 18)) === 8;
const RULES: Rule[] = [
  { slug: "diwali", name: "Diwali", rule: "Amavasya (new-moon tithi) prevailing at pradosh (about 6:30 pm IST), October–November", window: ["10-10", "11-20"], match: (d) => M(d, "Ashwin") && T(d, 18, 30) === 30 },
  { slug: "dhanteras", name: "Dhanteras", rule: "Krishna Trayodashi in the evening (pradosh), the 1–3 days before Diwali", window: ["10-05", "11-18"], match: (d, c) => { if (!c.diwali) return false; const gap = (Date.parse(c.diwali) - Date.parse(d)) / 86_400_000; return gap >= 1 && gap <= 3 && anyT(d, [18.5, 17, 15], 28) && M(d, "Ashwin"); } },
  { slug: "navratri", name: "Navratri (Sharad), first day", rule: "Shukla Pratipada in the first half of the day (sunrise to noon), September–October", window: ["09-15", "10-25"], match: (d) => M(d, "Ashwin") && anyT(d, [6, 9, 12], 1) },
  { slug: "ganesh-chaturthi", name: "Ganesh Chaturthi", rule: "Shukla Chaturthi at midday (madhyahna), August–September", window: ["08-15", "09-25"], match: (d) => M(d, "Bhadrapada") && T(d, 12) === 4 },
  { slug: "maha-shivratri", name: "Maha Shivratri", rule: "Krishna Chaturdashi at midnight (nishita), February–March", window: ["01-25", "03-25"], match: (d) => M(d, "Magha") && T(d, 23, 59) === 29 },
  { slug: "makar-sankranti", name: "Makar Sankranti", rule: "The day the Sun enters Makara (entry before about 6 pm IST), mid-January", window: ["01-10", "01-20"], match: sankranti },
  { slug: "pongal", name: "Pongal (Thai Pongal)", rule: "Same day as Makar Sankranti", window: ["01-10", "01-20"], match: sankranti },
  { slug: "vasant-panchami", name: "Vasant Panchami", rule: "Shukla Panchami in the forenoon (about 10 am IST), late January–February", window: ["01-15", "02-25"], match: (d) => M(d, "Magha") && T(d, 10) === 5 },
  { slug: "ram-navami", name: "Ram Navami", rule: "Shukla Navami in the middle of the day, March–April", window: ["03-15", "04-30"], match: (d) => M(d, "Chaitra") && anyT(d, [10, 12, 14], 9) },
  { slug: "hanuman-jayanti", name: "Hanuman Jayanti", rule: "Chaitra Purnima at sunrise (North Indian observance), March–May", window: ["03-25", "05-10"], match: (d) => M(d, "Chaitra") && T(d, 6) === 15 },
  { slug: "janmashtami", name: "Janmashtami", rule: "Krishna Ashtami at midnight (nishita), August–September", window: ["08-01", "09-15"], match: (d) => M(d, "Shravana") && T(d, 23, 59) === 23 },
  { slug: "raksha-bandhan", name: "Raksha Bandhan", rule: "Shravana Purnima in the afternoon (about 3 pm IST), July–September", window: ["07-20", "09-05"], match: (d) => M(d, "Shravana") && T(d, 15) === 15 },
  { slug: "akshaya-tritiya", name: "Akshaya Tritiya", rule: "Shukla Tritiya in the forenoon (sunrise to 11:30 am), April–May", window: ["04-10", "05-25"], match: (d) => M(d, "Vaishakha") && anyT(d, [6, 10, 11.5], 3) },
  { slug: "guru-purnima", name: "Guru Purnima", rule: "Ashadha Purnima at midday, June–August", window: ["06-20", "08-05"], match: (d) => M(d, "Ashadha") && T(d, 12) === 15 },
  { slug: "onam", name: "Onam (Thiruvonam)", rule: "Shravana nakshatra at sunrise while the Sun is in Simha, August–September", window: ["08-15", "09-25"], match: (d) => nakshatra(istAt(d, 6)) === "Shravana" && solarRashi(istAt(d, 6)) === 4 },
];

const YEARS = [2026, 2027, 2028];
const out: Record<string, { name: string; rule: string; dates: Record<number, string | null> }> = {};
for (const y of YEARS) {
  const ctx: { diwali?: string } = {};
  for (const r of [...RULES].sort((a) => (a.slug === "dhanteras" ? 1 : -1))) {         // Diwali first: Dhanteras is defined relative to it
    let found: string | null = null;
    for (let d = `${y}-01-01`; d <= `${y}-12-31`; d = addDays(d, 1)) if (r.match(d, ctx)) { found = d; break; }
    out[r.slug] ??= { name: r.name, rule: r.rule, dates: {} }; out[r.slug].dates[y] = found;
    if (r.slug === "diwali" && found) ctx.diwali = found;
  }
}
const today = new Date().toISOString().slice(0, 10);
const next = (s: string) => Object.values(out[s].dates).filter((x): x is string => !!x && x >= today).sort()[0] ?? null;
writeFileSync("data/festival-proposals.json", JSON.stringify(Object.fromEntries(Object.keys(out).map((s) => [s, { ...out[s], next: next(s) }])), null, 1));
const fmt = (d: string | null) => (d ? `${d} (${weekday(d).slice(0, 3)})` : "not found");
const md = `# Proposed festival dates (NOT confirmed)

Generated by \`scripts/propose-festival-dates.mts\` from the site's low-precision astronomical calendar using simple, traditional rules.
**These are proposals only.** Festival dates depend on regional rules (amanta vs purnimanta months, the exact hour of the tithi in your city, adhika months, observance traditions), so a published panchang can differ by a day. An administrator must check every date against an official panchang (for example Drik Panchang, or the panchang a temple or your family priest follows) before ticking **Confirmed** in Admin → Festival invitations. No invitation email is sent for a date that is not confirmed.

| Festival | Rule used | ${YEARS.join(" | ")} |
|---|---|${YEARS.map(() => "---|").join("")}
${Object.values(out).map((f) => `| ${f.name} | ${f.rule} | ${YEARS.map((y) => fmt(f.dates[y])).join(" | ")} |`).join("\n")}

Dates are India time. The next occurrence of each festival is loaded into the admin page as an **unconfirmed** date (only where no date was entered yet), ready to be checked and confirmed.
`;
writeFileSync("docs/FESTIVAL_DATES_PROPOSED.md", md);
console.log(md.split("\n").filter((l) => l.startsWith("|")).map((l) => l.split("|").filter((_, i) => i === 1 || i > 2).join("|")).join("\n"));
