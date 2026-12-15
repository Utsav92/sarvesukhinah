import calculated from "../../data/festival-proposals.json";
import { dayInfo, type DayInfo } from "@/lib/panchang";
import { byId } from "@/data/library";

/**
 * The Divine Library's card of the day uses the same signals as the ceremony suggestions on the Auspicious days page
 * (festival, tithi, nakshatra, lunar month, weekday) and the same weights, but each signal points to a figure instead of a puja.
 * These are traditional associations, not predictions; customs vary by region and family.
 */
export type CardReason = { kind: "festival" | "tithi" | "nakshatra" | "month" | "weekday"; title: string; detail: string };
export type CardOfDay = { id: string; reasons: CardReason[]; line: string };

const W = { tithi: 200, weekday: 80, nakshatra: 70, month: 35 };
const festivalWeight = (days: number) => (days === 0 ? 300 : days <= 3 ? 260 - days * 15 : days <= 7 ? 130 - days * 5 : 30);

const FESTIVAL_FIGURE: Record<string, string> = {
  diwali: "lakshmi", dhanteras: "lakshmi", navratri: "durga", "ganesh-chaturthi": "ganesha", "maha-shivratri": "shiva", "makar-sankranti": "surya",
  "vasant-panchami": "saraswati", "ram-navami": "rama", "hanuman-jayanti": "hanuman", janmashtami: "krishna", "akshaya-tritiya": "lakshmi",
  "guru-purnima": "vyasa", onam: "vamana", pongal: "surya", "raksha-bandhan": "krishna",
};
const TITHI: { when: (d: DayInfo) => boolean; id: string; title: string; detail: string; weight: number }[] = [
  { when: (d) => d.index === 15 && d.paksha === "Shukla", id: "vishnu", title: "Purnima (full moon)", detail: "Purnima is traditionally kept for Satyanarayana, a form of Vishnu.", weight: W.tithi },
  { when: (d) => d.index === 15 && d.paksha === "Krishna", id: "yama", title: "Amavasya (new moon)", detail: "Amavasya is the day for remembering ancestors, and Yama is lord of the departed.", weight: W.tithi },
  { when: (d) => d.index === 11, id: "vishnu", title: "Ekadashi", detail: "The eleventh tithi is observed for Vishnu with fasting.", weight: W.tithi },
  { when: (d) => ((d.pradoshTithi - 1) % 15) + 1 === 13, id: "shiva", title: "Pradosh", detail: "Pradosh, Trayodashi at dusk, is kept for Shiva.", weight: W.tithi },
  { when: (d) => d.index === 4, id: "ganesha", title: "Chaturthi", detail: "Chaturthi is observed for Ganesha.", weight: W.tithi - 10 },
  { when: (d) => d.index === 14 && d.paksha === "Krishna", id: "shiva", title: "Masik Shivratri", detail: "Krishna-paksha Chaturdashi is a monthly day for Shiva.", weight: W.tithi - 10 },
  { when: (d) => d.index === 8, id: "durga", title: "Ashtami", detail: "The eighth tithi is associated with the Goddess.", weight: W.tithi - 20 },
];
const NAKSHATRA: Record<string, [string, string]> = {
  Rohini: ["krishna", "Rohini is the birth star of Krishna."], Punarvasu: ["rama", "Punarvasu is the birth star of Rama."], Ardra: ["shiva", "Ardra is ruled by Rudra, a form of Shiva."],
  Pushya: ["lakshmi", "Pushya is held to be among the most auspicious stars for prosperity."], Hasta: ["surya", "Hasta is ruled by Savitr, a form of the Sun."],
  Shravana: ["vishnu", "Shravana is ruled by Vishnu."],
};
const MONTH: Record<string, [string, string]> = {
  Chaitra: ["rama", "Chaitra brings Ram Navami."], Vaishakha: ["lakshmi", "Vaishakha holds Akshaya Tritiya."], Jyeshtha: ["shani", "Jyeshtha brings Shani Jayanti."],
  Ashadha: ["vishnu", "Ashadha leads into Guru Purnima and the Chaturmas of Vishnu."], Shravana: ["shiva", "Shravana is the month of Shiva."], Bhadrapada: ["ganesha", "Bhadrapada brings Ganesh Chaturthi."],
  Ashwin: ["durga", "Ashwin is the month of Sharad Navratri and the Goddess."], Kartika: ["lakshmi", "Kartika holds Diwali."], Margashirsha: ["krishna", "Margashirsha is a month of devotion to Krishna."],
  Pausha: ["surya", "Pausha is a time for Surya and Vishnu worship."], Magha: ["saraswati", "Magha brings Vasant Panchami."], Phalguna: ["shiva", "Phalguna holds Maha Shivratri."],
};
const WEEKDAY: Record<string, [string, string]> = {
  Sunday: ["surya", "Surya, the Sun"], Monday: ["shiva", "Shiva"], Tuesday: ["hanuman", "Hanuman"], Wednesday: ["ganesha", "Ganesha"],
  Thursday: ["vishnu", "Vishnu"], Friday: ["lakshmi", "Lakshmi"], Saturday: ["shani", "Shani"],
};

/** Picks one figure for an IST day string (yyyy-mm-dd). The same day always gives the same card. */
export function cardOfDay(day: string): CardOfDay {
  const info = dayInfo(day), score = new Map<string, number>(), why = new Map<string, CardReason[]>();
  const add = (id: string, reason: CardReason, w: number) => { if (!byId.has(id)) return; score.set(id, (score.get(id) ?? 0) + w); why.set(id, [...(why.get(id) ?? []), reason]); };
  for (const [slug, f] of Object.entries(calculated)) {
    const id = FESTIVAL_FIGURE[slug]; if (!id) continue;
    for (const date of Object.values(f.dates)) {
      const n = Math.round((Date.parse(date) - Date.parse(day)) / 86_400_000);
      if (n >= 0 && n <= 7) add(id, { kind: "festival", title: `${f.name.replace(/ \(.*\)|, first day/, "")} ${n === 0 ? "today" : `in ${n} day${n > 1 ? "s" : ""}`}`, detail: "Date calculated from the panchang; confirm locally." }, festivalWeight(n));
    }
  }
  for (const r of TITHI) if (r.when(info) || (info.skipped && r.when({ ...info, ...info.skipped }))) add(r.id, { kind: "tithi", title: `${r.title} today`, detail: r.detail }, r.weight);
  const m = MONTH[info.lunarMonth]; if (m) add(m[0], { kind: "month", title: `${info.lunarMonth} month`, detail: m[1] }, W.month);
  const n = NAKSHATRA[info.nakshatra]; if (n) add(n[0], { kind: "nakshatra", title: `${info.nakshatra} nakshatra`, detail: n[1] }, W.nakshatra);
  const wd = WEEKDAY[info.weekday]; if (wd) add(wd[0], { kind: "weekday", title: info.weekday, detail: `${info.weekday} is traditionally dedicated to ${wd[1]}.` }, W.weekday);
  // a stable tie-break so the choice never flickers: higher score, then a rotation by the date
  const rot = Math.floor(Date.parse(day) / 86_400_000);
  const ranked = [...score].sort((a, b) => b[1] - a[1] || ((a[0].length + rot) % 7) - ((b[0].length + rot) % 7) || a[0].localeCompare(b[0]));
  const id = ranked[0]?.[0] ?? "ganesha";
  const reasons = (why.get(id) ?? []).sort((a, b) => Number(b.kind === "festival") - Number(a.kind === "festival"));
  return { id, reasons, line: `${info.weekday}, ${info.paksha} paksha ${info.tithiName} · ${info.lunarMonth} month · Moon in ${info.nakshatra}` };
}
