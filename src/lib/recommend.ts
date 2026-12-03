import { db } from "@/lib/db";
import { addDays, dayInfo, istDay, type DayInfo } from "@/lib/panchang";

/**
 * Suggests ceremonies for a date from (1) the admin-confirmed festival calendar, (2) the moon's tithi (purnima, amavasya, ekadashi,
 * pradosh, chaturthi, chaturdashi), (3) the lunar month's traditional associations, and (4) the weekday's deity. Every suggestion
 * carries a plain-language reason. These are TRADITIONAL associations, not predictions: customs vary by region and family, and
 * nothing here promises any outcome. Only published ceremonies are ever returned.
 */
export type Reason = { kind: "festival" | "tithi" | "month" | "weekday" | "avoid"; title: string; detail: string };
export type Rec = { slug: string; title: string; reasons: Reason[]; score: number; onDate?: string };

type Rule = { when: (d: DayInfo) => boolean; slugs: string[]; reason: Reason; weight: number };
const W = { festival: 200, tithi: 60, month: 35, weekday: 15 };

const TITHI_RULES: Rule[] = [
  { when: (d) => d.index === 15 && d.paksha === "Shukla", slugs: ["satyanarayan-puja", "satyanarayan-puja-for-home", "sri-satyanarayana-vratham"], weight: W.tithi, reason: { kind: "tithi", title: "Purnima (full moon)", detail: "Satyanarayan puja is traditionally performed on the full moon." } },
  { when: (d) => d.index === 15 && d.paksha === "Krishna", slugs: ["tarpan", "pitru-paksha-shraddha", "annual-shraddha", "kaal-sarp-pitra-puja"], weight: W.tithi, reason: { kind: "tithi", title: "Amavasya (new moon)", detail: "A traditional day to remember ancestors with tarpan and shraddha." } },
  { when: (d) => d.index === 11, slugs: ["ekadashi-vrat-puja", "vishnu-puja", "vishnu-sahasranama-path"], weight: W.tithi, reason: { kind: "tithi", title: "Ekadashi", detail: "The eleventh tithi is observed for Lord Vishnu with fasting and puja." } },
  { when: (d) => ((d.pradoshTithi - 1) % 15) + 1 === 13, slugs: ["pradosh-vrat-puja", "rudrabhishek", "maha-mrityunjaya-jaap"], weight: W.tithi, reason: { kind: "tithi", title: "Pradosh (Trayodashi at dusk)", detail: "Pradosh vrat and Shiva puja are traditionally done at twilight on Trayodashi." } },
  { when: (d) => d.index === 4 && d.paksha === "Krishna", slugs: ["sankashti-chaturthi-puja", "ganesh-puja"], weight: W.tithi, reason: { kind: "tithi", title: "Sankashti Chaturthi", detail: "Krishna-paksha Chaturthi is observed for Lord Ganesha." } },
  { when: (d) => d.index === 4 && d.paksha === "Shukla", slugs: ["ganesh-puja", "siddhivinayak-vrat-puja"], weight: W.tithi - 15, reason: { kind: "tithi", title: "Vinayaka Chaturthi", detail: "Shukla-paksha Chaturthi is also associated with Lord Ganesha." } },
  { when: (d) => d.index === 14 && d.paksha === "Krishna", slugs: ["rudrabhishek", "maha-shivratri-puja"], weight: W.tithi - 10, reason: { kind: "tithi", title: "Masik Shivratri", detail: "Krishna-paksha Chaturdashi is a monthly day of Shiva worship." } },
  { when: (d) => d.index === 8, slugs: ["durga-puja", "durga-saptashati-path"], weight: W.tithi - 20, reason: { kind: "tithi", title: "Ashtami", detail: "The eighth tithi is associated with the Goddess." } },
];

const MONTH_RULES: { month: string; slugs: string[]; detail: string }[] = [
  { month: "Chaitra", slugs: ["navratri-puja", "navratri-ghatasthapana", "ram-navami-puja", "hanuman-jayanti-puja"], detail: "Chaitra is traditionally the month of Chaitra Navratri, Ram Navami and Hanuman Jayanti." },
  { month: "Vaishakha", slugs: ["lakshmi-puja", "griha-pravesh", "satyanarayan-puja"], detail: "Vaishakha, with Akshaya Tritiya, is considered auspicious for beginnings." },
  { month: "Jyeshtha", slugs: ["shani-jayanti-puja", "shani-shanti-puja", "nirjala-ekadashi-katha"], detail: "Jyeshtha brings Shani Jayanti and Nirjala Ekadashi." },
  { month: "Ashadha", slugs: ["vishnu-puja", "guru-purnima-puja", "ekadashi-vrat-puja"], detail: "Ashadha leads into Guru Purnima and the Chaturmas period of Vishnu worship." },
  { month: "Shravana", slugs: ["rudrabhishek", "somvar-vrat-puja", "maha-mrityunjaya-jaap", "pradosh-vrat-puja"], detail: "Shravana is the month of Lord Shiva: Somvar vrat, Rudrabhishek and Shiva puja." },
  { month: "Bhadrapada", slugs: ["ganesh-chaturthi-puja", "ganesh-chaturthi-sthapana", "pitru-paksha-shraddha"], detail: "Bhadrapada brings Ganesh Chaturthi, and its dark half is Pitru Paksha for ancestors." },
  { month: "Ashwin", slugs: ["navratri-puja", "durga-puja", "durga-saptashati-path", "saraswati-puja", "lakshmi-puja"], detail: "Ashwin is the month of Sharad Navratri and the worship of the Goddess, and in the amanta calendar it ends with Diwali." },
  { month: "Kartika", slugs: ["lakshmi-puja", "satyanarayan-puja", "tulsi-vivah", "kartik-purnima-puja"], detail: "Kartika holds Diwali, Tulsi Vivah and Kartik Purnima." },
  { month: "Margashirsha", slugs: ["vishnu-sahasranama-path", "satyanarayan-puja", "hanuman-chalisa-path"], detail: "Margashirsha is a month of devotion to Lord Vishnu and Krishna." },
  { month: "Pausha", slugs: ["surya-graha-shanti", "vishnu-puja", "satyanarayan-puja"], detail: "Pausha is a time for Surya and Vishnu worship; many families avoid starting weddings or housewarming in this period." },
  { month: "Magha", slugs: ["saraswati-puja", "surya-graha-shanti", "tarpan"], detail: "Magha brings Vasant Panchami, Makar Sankranti-season daan and holy bathing." },
  { month: "Phalguna", slugs: ["maha-shivratri-puja", "rudrabhishek", "lakshmi-puja"], detail: "Phalguna holds Maha Shivratri and Holi." },
];
const WEEKDAY: Record<string, { slugs: string[]; deity: string }> = {
  Sunday: { slugs: ["surya-graha-shanti"], deity: "Surya (the Sun)" }, Monday: { slugs: ["somvar-vrat-puja", "rudrabhishek"], deity: "Lord Shiva" },
  Tuesday: { slugs: ["hanuman-puja", "hanuman-chalisa-path"], deity: "Hanuman" }, Wednesday: { slugs: ["ganesh-puja"], deity: "Lord Ganesha" },
  Thursday: { slugs: ["vishnu-puja", "guru-graha-shanti", "satyanarayan-puja"], deity: "Lord Vishnu and Guru" }, Friday: { slugs: ["lakshmi-puja", "durga-puja"], deity: "Goddess Lakshmi and Devi" },
  Saturday: { slugs: ["shani-shanti-puja", "hanuman-puja"], deity: "Shani and Hanuman" },
};
const CHATURMAS = new Set(["Ashadha", "Shravana", "Bhadrapada", "Ashwin", "Kartika"]); // roughly Devshayani to Prabodhini Ekadashi

/** Notes people ask for: when many families avoid starting weddings, housewarming or new ventures. */
export function cautions(d: DayInfo): Reason[] {
  const out: Reason[] = [];
  if (d.rashi === "Dhanu" || d.rashi === "Meena") out.push({ kind: "avoid", title: "Kharmas period", detail: `Many families avoid weddings and housewarmings while the Sun is in ${d.rashi} (${d.rashi === "Dhanu" ? "about mid-December to mid-January" : "about mid-March to mid-April"}). Check with Shri Janak Pandya.` });
  if (CHATURMAS.has(d.lunarMonth) && d.lunarMonth !== "Kartika") out.push({ kind: "avoid", title: "Chaturmas", detail: "In the four months from Devshayani to Prabodhini Ekadashi, many communities avoid weddings and housewarming; daily worship and vrat are encouraged." });
  return out;
}

export function describeDay(d: DayInfo) {
  return `${d.weekday}, ${d.paksha} paksha ${d.tithiName} · ${d.lunarMonth} month · Moon in ${d.nakshatra}`;
}

export async function recommendFor(day: string, opts: { limit?: number; withinDays?: number } = {}): Promise<{ info: DayInfo; recs: Rec[]; notes: Reason[] }> {
  const info = dayInfo(day), pool = new Map<string, Rec>();
  const add = (slug: string, reason: Reason, score: number, onDate?: string) => { const r = pool.get(slug) ?? { slug, title: "", reasons: [], score: 0, onDate }; r.reasons.push(reason); r.score += score; if (onDate && (!r.onDate || onDate < r.onDate)) r.onDate = onDate; pool.set(slug, r); };

  // 1) admin-confirmed festivals in the window
  const horizon = addDays(day, opts.withinDays ?? 21);
  const fests = await db.festival.findMany({ where: { confirmed: true, active: true, date: { gte: new Date(`${day}T00:00:00Z`), lte: new Date(`${horizon}T00:00:00Z`) } }, orderBy: { date: "asc" } });
  for (const f of fests) { const fd = istDay(new Date(f.date!.getTime() + 12 * 3_600_000)); const when = fd === day ? "today" : `on ${f.date!.toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "long" })}`; for (const s of f.serviceSlugs) add(s, { kind: "festival", title: `${f.name} ${when}`, detail: f.blurb || `${f.name} is coming up.` }, W.festival - Math.min(40, Math.round((f.date!.getTime() - new Date(`${day}T00:00:00Z`).getTime()) / 86_400_000)), fd); }

  // 2) the moon's tithi: today and the next few days
  for (let i = 0; i <= Math.min(opts.withinDays ?? 21, 14); i++) {
    const dd = addDays(day, i), di = i === 0 ? info : dayInfo(dd), label = i === 0 ? "today" : `on ${new Date(`${dd}T12:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })}`;
    for (const r of TITHI_RULES) if (r.when(di)) for (const s of r.slugs) add(s, { ...r.reason, title: `${r.reason.title} ${label}` }, r.weight - i * 2, dd);
  }
  // 3) the lunar month
  const m = MONTH_RULES.find((x) => x.month === info.lunarMonth);
  if (m) for (const s of m.slugs) add(s, { kind: "month", title: `${info.lunarMonth} month`, detail: m.detail }, W.month);
  // 4) the weekday
  const wd = WEEKDAY[info.weekday]; if (wd) for (const s of wd.slugs) add(s, { kind: "weekday", title: info.weekday, detail: `${info.weekday} is traditionally dedicated to ${wd.deity}.` }, W.weekday);

  const slugs = [...pool.keys()];
  const svcs = await db.service.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED" }, select: { slug: true, title: true } });
  const title = new Map(svcs.map((s) => [s.slug, s.title]));
  const recs = [...pool.values()].filter((r) => title.has(r.slug)).map((r) => ({ ...r, title: title.get(r.slug)! })).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title)).slice(0, opts.limit ?? 8);
  return { info, recs, notes: cautions(info) };
}

/** Upcoming key days (purnima, amavasya, ekadashi, pradosh, chaturthi) in the next N days, for the calendar page. */
export function upcomingDays(from: string, n = 30) {
  const out: { day: string; info: DayInfo; labels: string[] }[] = [];
  for (let i = 0; i < n; i++) {
    const day = addDays(from, i), info = dayInfo(day), labels: string[] = [];
    if (info.index === 15) labels.push(info.paksha === "Shukla" ? "Purnima (full moon)" : "Amavasya (new moon)");
    if (info.index === 11) labels.push("Ekadashi");
    if (((info.pradoshTithi - 1) % 15) + 1 === 13) labels.push("Pradosh");
    if (info.index === 4 && info.paksha === "Krishna") labels.push("Sankashti Chaturthi");
    if (info.index === 14 && info.paksha === "Krishna") labels.push("Masik Shivratri");
    if (info.sankrantiToday) labels.push(`Sankranti (Sun enters ${dayInfo(addDays(day, 1)).rashi})`);
    if (labels.length) out.push({ day, info, labels });
  }
  return out;
}

/** The next days (within `n`) on which this ceremony is traditionally favoured by the tithi rules. Synchronous: no database. */
export function nextFavourableDays(slug: string, from: string, n = 75, max = 4): { day: string; weekday: string; title: string; detail: string }[] {
  const out: { day: string; weekday: string; title: string; detail: string }[] = [];
  for (let i = 0; i < n && out.length < max; i++) {
    const day = addDays(from, i), info = dayInfo(day);
    const rule = TITHI_RULES.find((r) => r.slugs.includes(slug) && r.when(info));
    if (rule) out.push({ day, weekday: info.weekday, title: rule.reason.title, detail: rule.reason.detail });
  }
  return out;
}
