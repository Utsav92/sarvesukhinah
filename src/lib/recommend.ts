import { db } from "@/lib/db";
import calculated from "../../data/festival-proposals.json";
import { addDays, dayInfo, type DayInfo } from "@/lib/panchang";

/**
 * Suggests ceremonies for a date from (1) the festival calendar (admin-confirmed dates, otherwise calculated ones, labelled as such), (2) the moon's tithi (purnima, amavasya, ekadashi,
 * pradosh, chaturthi, chaturdashi), (3) the lunar month's traditional associations, and (4) the weekday's deity. Every suggestion
 * carries a plain-language reason. These are TRADITIONAL associations, not predictions: customs vary by region and family, and
 * nothing here promises any outcome. Only published ceremonies are ever returned.
 */
export type Reason = { kind: "festival" | "tithi" | "nakshatra" | "month" | "weekday" | "avoid"; title: string; detail: string };
export type Rec = { slug: string; title: string; reasons: Reason[]; score: number; onDate?: string };

type Rule = { when: (d: DayInfo) => boolean; slugs: string[]; reason: Reason; weight: number };
// What applies on the day itself must outrank what is merely coming up, so that the suggestions change from day to day.
const W = { tithi: 200, weekday: 80, nakshatra: 70, month: 35 };
const festivalWeight = (days: number) => (days === 0 ? 300 : days <= 3 ? 260 - days * 15 : days <= 7 ? 130 - days * 5 : 30);
const upcomingTithiWeight = (days: number) => 25 - days;
/** Ceremonies for each festival, used when the festival has none entered. */
const FESTIVAL_SERVICES: Record<string, string[]> = {
  diwali: ["diwali-lakshmi-puja", "lakshmi-puja", "ganesh-lakshmi-puja-for-business"], dhanteras: ["dhanteras-puja", "dhanvantari-puja", "laxmi-kubera-puja"],
  navratri: ["navratri-ghatasthapana", "navratri-puja", "durga-puja"], "ganesh-chaturthi": ["ganesh-chaturthi-puja", "ganesh-chaturthi-sthapana"],
  "maha-shivratri": ["maha-shivratri-puja", "rudrabhishek", "maha-shivratri-jagran"], "makar-sankranti": ["surya-graha-shanti", "satyanarayan-puja"],
  "vasant-panchami": ["saraswati-puja", "vidyarambha-samskara", "saraswati-homam"], "ram-navami": ["ram-navami-puja", "ramayan-path"],
  "hanuman-jayanti": ["hanuman-jayanti-puja", "hanuman-puja", "hanuman-chalisa-path"], janmashtami: ["janmashtami-puja", "krishna-janmotsav-abhishek"],
  "akshaya-tritiya": ["akshaya-tritiya-puja", "akshaya-tritiya-puja-at-home", "lakshmi-puja"], "guru-purnima": ["guru-purnima-puja", "satyanarayan-puja"],
};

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

/** The rule applies to the sunrise tithi, or to a tithi that begins and ends within the day. */
const applies = (r: Rule, d: DayInfo) => r.when(d) || (!!d.skipped && r.when({ ...d, ...d.skipped }));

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
/** Traditional associations of the Moon's nakshatra. `begins` = a new start, left out on days the panchang advises against one. */
const NAKSHATRA_RULES: { stars: string[]; slugs: string[]; detail: string; begins?: boolean }[] = [
  { stars: ["Ashwini"], slugs: ["dhanvantari-puja"], detail: "Ashwini is linked with the healer twins, the Ashwini Kumaras." },
  { stars: ["Rohini"], slugs: ["radha-krishna-puja"], detail: "Rohini is the birth star of Lord Krishna." },
  { stars: ["Ardra"], slugs: ["rudrabhishek", "laghu-rudra"], detail: "Ardra is ruled by Rudra, a form of Lord Shiva." },
  { stars: ["Punarvasu"], slugs: ["ramayan-path"], detail: "Punarvasu is the birth star of Lord Rama." },
  { stars: ["Pushya"], slugs: ["laxmi-kubera-puja", "lakshmi-puja"], detail: "Pushya is held to be among the most auspicious stars for prosperity." },
  { stars: ["Hasta"], slugs: ["surya-graha-shanti"], detail: "Hasta is ruled by Savitr, a form of the Sun." },
  { stars: ["Chitra"], slugs: ["vastu-shanti-puja", "machinery-puja"], detail: "Chitra is ruled by Vishvakarma, the divine builder." },
  { stars: ["Shravana"], slugs: ["vishnu-puja", "vishnu-sahasranama-path"], detail: "Shravana is ruled by Lord Vishnu." },
  { stars: ["Ashwini", "Ashlesha", "Magha", "Jyeshtha", "Mula", "Revati"], slugs: ["gand-mool-nakshatra-shanti", "nakshatra-shanti"], detail: "A Gand Mool star: shanti is traditionally done for those born under it." },
  { stars: ["Ashwini", "Rohini", "Mrigashira", "Punarvasu", "Pushya", "Hasta", "Chitra", "Swati", "Shravana", "Dhanishta", "Revati"], slugs: ["namkaran-samskara", "annaprashan-samskara"], detail: "Traditionally counted favourable for a child’s samskaras.", begins: true },
  { stars: ["Punarvasu", "Swati", "Shravana", "Dhanishta", "Shatabhisha"], slugs: ["vehicle-puja"], detail: "A ‘movable’ star, traditionally liked for vehicles and journeys.", begins: true },
];
/** What today's panchang says against starting something new. */
export function against(d: DayInfo): string[] {
  const out: string[] = [];
  if (d.karana === "Vishti") out.push("Vishti (Bhadra) karana");
  if (d.yoga === "Vyatipata" || d.yoga === "Vaidhriti") out.push(`${d.yoga} yoga`);
  if (d.index === 15 && d.paksha === "Krishna") out.push("Amavasya");
  else if (d.index === 4 || d.index === 9 || d.index === 14) out.push(`${d.tithiName} (a ‘rikta’ tithi)`);
  return out;
}

const CHATURMAS = new Set(["Ashadha", "Shravana", "Bhadrapada", "Ashwin", "Kartika"]); // roughly Devshayani to Prabodhini Ekadashi

/** Notes people ask for: when many families avoid starting weddings, housewarming or new ventures. */
export function cautions(d: DayInfo): Reason[] {
  const out: Reason[] = [];
  if (d.rashi === "Dhanu" || d.rashi === "Meena") out.push({ kind: "avoid", title: "Kharmas period", detail: `Many families avoid weddings and housewarmings while the Sun is in ${d.rashi} (${d.rashi === "Dhanu" ? "about mid-December to mid-January" : "about mid-March to mid-April"}). Check with Shri Janak Pandya.` });
  if (CHATURMAS.has(d.lunarMonth) && d.lunarMonth !== "Kartika") out.push({ kind: "avoid", title: "Chaturmas", detail: "In the four months from Devshayani to Prabodhini Ekadashi, many communities avoid weddings and housewarming; daily worship and vrat are encouraged." });
  const a = against(d);
  if (a.length) out.push({ kind: "avoid", title: "Today’s panchang", detail: `${a.join(", ")}: many families avoid beginning new ventures. Worship and vrat continue as usual. Check with Shri Janak Pandya.` });
  return out;
}

export function describeDay(d: DayInfo) {
  return `${d.weekday}, ${d.paksha} paksha ${d.tithiName} · ${d.lunarMonth} month · Moon in ${d.nakshatra}`;
}

/** Keeps the order by score, but lets one reason fill at most two places while others are waiting. */
function varied(sorted: Rec[], limit: number): Rec[] {
  const used = new Map<string, number>(), picked: Rec[] = [];
  for (const r of sorted) { const k = r.reasons[0].title, n = used.get(k) ?? 0; if (n < 2 && picked.length < limit) { picked.push(r); used.set(k, n + 1); } }
  for (const r of sorted) if (picked.length < limit && !picked.includes(r)) picked.push(r);
  return picked.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

export async function recommendFor(day: string, opts: { limit?: number; withinDays?: number } = {}): Promise<{ info: DayInfo; recs: Rec[]; notes: Reason[] }> {
  const info = dayInfo(day), pool = new Map<string, Rec>(), strength = new Map<Reason, number>();
  const add = (slug: string, reason: Reason, score: number, onDate?: string) => { const r = pool.get(slug) ?? { slug, title: "", reasons: [], score: 0, onDate }; strength.set(reason, score); r.reasons.push(reason); r.score += score; if (onDate && (!r.onDate || onDate < r.onDate)) r.onDate = onDate; pool.set(slug, r); };

  // 1) festivals in the window: admin-confirmed dates win; otherwise the calculated date, said to be calculated
  const horizon = addDays(day, opts.withinDays ?? 21);
  const rows = await db.festival.findMany();
  const daysUntil = (d: string) => Math.round((Date.parse(d) - Date.parse(day)) / 86_400_000);
  const addFestival = (name: string, date: string, slugs: string[], detail: string) => {
    const n = daysUntil(date), when = n === 0 ? "today" : `on ${new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "long" })}`;
    for (const s of slugs) add(s, { kind: "festival", title: `${name} ${when}`, detail }, festivalWeight(n), date);
  };
  const confirmed = new Set<string>(); // "slug:year" already covered by a confirmed date
  for (const f of rows) {
    if (!f.confirmed || !f.date) continue;
    const date = f.date.toISOString().slice(0, 10);
    confirmed.add(`${f.slug}:${date.slice(0, 4)}`);
    if (f.active && date >= day && date <= horizon) addFestival(f.name, date, f.serviceSlugs.length ? f.serviceSlugs : (FESTIVAL_SERVICES[f.slug] ?? []), f.blurb || `${f.name} is coming up.`);
  }
  const off = new Set(rows.filter((f) => !f.active).map((f) => f.slug));
  for (const [slug, f] of Object.entries(calculated)) {
    if (off.has(slug) || !FESTIVAL_SERVICES[slug]) continue;
    for (const date of Object.values(f.dates)) if (date && date >= day && date <= horizon && !confirmed.has(`${slug}:${date.slice(0, 4)}`)) addFestival(f.name.replace(/ \(.*\)|, first day/, ""), date, FESTIVAL_SERVICES[slug], "Date calculated from the calendar; confirm it with Shri Janak Pandya.");
  }

  // 2) the moon's tithi: today and the next few days
  for (let i = 0; i <= Math.min(opts.withinDays ?? 21, 14); i++) {
    const dd = addDays(day, i), di = i === 0 ? info : dayInfo(dd), label = i === 0 ? "today" : `on ${new Date(`${dd}T12:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })}`;
    for (const r of TITHI_RULES) if (applies(r, di)) for (const s of r.slugs) add(s, { ...r.reason, title: `${r.reason.title} ${label}` }, i === 0 ? r.weight : upcomingTithiWeight(i), dd);
  }
  // 3) the lunar month
  const m = MONTH_RULES.find((x) => x.month === info.lunarMonth);
  if (m) for (const s of m.slugs) add(s, { kind: "month", title: `${info.lunarMonth} month`, detail: m.detail }, W.month);
  // 4) the Moon's nakshatra
  const blocked = against(info).length > 0;
  for (const r of NAKSHATRA_RULES) if (r.stars.includes(info.nakshatra) && !(r.begins && blocked)) for (const s of r.slugs) add(s, { kind: "nakshatra", title: `${info.nakshatra} nakshatra`, detail: r.detail }, W.nakshatra);
  // 5) the weekday
  const wd = WEEKDAY[info.weekday]; if (wd) for (const s of wd.slugs) add(s, { kind: "weekday", title: info.weekday, detail: `${info.weekday} is traditionally dedicated to ${wd.deity}.` }, W.weekday);

  const slugs = [...pool.keys()];
  const svcs = await db.service.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED" }, select: { slug: true, title: true } });
  const title = new Map(svcs.map((s) => [s.slug, s.title]));
  const recs = [...pool.values()].filter((r) => title.has(r.slug)).map((r) => ({ ...r, title: title.get(r.slug)! })).sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  for (const r of recs) r.reasons.sort((a, b) => strength.get(b)! - strength.get(a)!);
  return { info, recs: varied(recs, opts.limit ?? 8), notes: cautions(info) };
}

/** Upcoming key days (purnima, amavasya, ekadashi, pradosh, chaturthi) in the next N days, for the calendar page. */
export function upcomingDays(from: string, n = 30) {
  const out: { day: string; info: DayInfo; labels: string[] }[] = [];
  for (let i = 0; i < n; i++) {
    const day = addDays(from, i), info = dayInfo(day), labels: string[] = [];
    for (const t of [info, ...(info.skipped ? [info.skipped] : [])]) {
      if (t.index === 15) labels.push(t.paksha === "Shukla" ? "Purnima (full moon)" : "Amavasya (new moon)");
      if (t.index === 11) labels.push("Ekadashi");
      if (t.index === 4 && t.paksha === "Krishna") labels.push("Sankashti Chaturthi");
      if (t.index === 14 && t.paksha === "Krishna") labels.push("Masik Shivratri");
    }
    if (((info.pradoshTithi - 1) % 15) + 1 === 13) labels.push("Pradosh");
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
    const rule = TITHI_RULES.find((r) => r.slugs.includes(slug) && applies(r, info));
    if (rule) out.push({ day, weekday: info.weekday, title: rule.reason.title, detail: rule.reason.detail });
  }
  return out;
}
