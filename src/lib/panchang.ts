/**
 * Approximate panchang from astronomy: where the Sun and Moon are. Meeus' low-precision series (Astronomical Algorithms,
 * ch. 25 and 47 truncated): Sun to ~0.01°, Moon to ~0.3° (about 40 minutes of lunar motion). That is enough to say which tithi a
 * day falls in except when a tithi changes close to the moment we look. It is NOT a printed panchang: the day is read at Mumbai
 * sunrise (where Shri Janak Pandya is based), with no adhika-masa and no regional variations. Use for suggestions only.
 */
const rad = (d: number) => (d * Math.PI) / 180;
const norm = (d: number) => ((d % 360) + 360) % 360;
const jd = (d: Date) => d.getTime() / 86_400_000 + 2440587.5;

export function sunLongitude(d: Date): number {
  const T = (jd(d) - 2451545) / 36525;
  const L0 = 280.46646 + 36000.76983 * T, M = rad(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  return norm(L0 + C - 0.00569 - 0.00478 * Math.sin(rad(125.04 - 1934.136 * T)));
}
export function moonLongitude(d: Date): number {
  const T = (jd(d) - 2451545) / 36525;
  const Lp = 218.3164477 + 481267.88123421 * T, D = rad(297.8501921 + 445267.1114034 * T), M = rad(357.5291092 + 35999.0502909 * T);
  const Mp = rad(134.9633964 + 477198.8675055 * T), F = rad(93.272095 + 483202.0175233 * T);
  const s = 6.288774 * Math.sin(Mp) + 1.274027 * Math.sin(2 * D - Mp) + 0.658314 * Math.sin(2 * D) + 0.213618 * Math.sin(2 * Mp) - 0.185116 * Math.sin(M) - 0.114332 * Math.sin(2 * F)
    + 0.058793 * Math.sin(2 * D - 2 * Mp) + 0.057066 * Math.sin(2 * D - M - Mp) + 0.053322 * Math.sin(2 * D + Mp) + 0.045758 * Math.sin(2 * D - M) - 0.040923 * Math.sin(M - Mp)
    - 0.03472 * Math.sin(D) - 0.030383 * Math.sin(M + Mp) + 0.015327 * Math.sin(2 * D - 2 * F) - 0.012528 * Math.sin(Mp + 2 * F) + 0.01098 * Math.sin(Mp - 2 * F);
  return norm(Lp + s);
}
/** Lahiri ayanamsa (sidereal offset), good to a few arc-minutes for this century. */
export const ayanamsa = (d: Date) => 23.853 + 0.013969 * ((jd(d) - 2451545) / 365.25);

/** Moon minus Sun, 0–360°. 0 = new moon (amavasya), 180 = full moon (purnima). */
export const elongation = (d: Date) => norm(moonLongitude(d) - sunLongitude(d));
export const tithiNumber = (d: Date) => Math.floor(elongation(d) / 12) + 1; // 1..30

const TITHI = ["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi"];
export function tithiName(n: number): { name: string; paksha: "Shukla" | "Krishna"; index: number } {
  if (n === 15) return { name: "Purnima", paksha: "Shukla", index: 15 };
  if (n === 30) return { name: "Amavasya", paksha: "Krishna", index: 15 };
  const i = ((n - 1) % 15) + 1; return { name: TITHI[i - 1], paksha: n < 15 ? "Shukla" : "Krishna", index: i };
}
export const NAKSHATRA = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
export const nakshatra = (d: Date) => NAKSHATRA[Math.floor(norm(moonLongitude(d) - ayanamsa(d)) / (360 / 27))];
const RASHI = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"];
export const solarRashi = (d: Date) => Math.floor(norm(sunLongitude(d) - ayanamsa(d)) / 30); // 0 = Mesha

// Amanta lunar months, named by the sidereal sign the Sun is in at the preceding new moon (Meena → Chaitra, Mesha → Vaishakha, ...).
const MONTHS = ["Chaitra", "Vaishakha", "Jyeshtha", "Ashadha", "Shravana", "Bhadrapada", "Ashwin", "Kartika", "Margashirsha", "Pausha", "Magha", "Phalguna"];
/** Most recent moment the elongation crossed 0 (new moon), searching back up to 31 days. */
export function previousNewMoon(d: Date): Date {
  let t = d.getTime(); const step = 3_600_000;
  for (let i = 0; i < 31 * 24; i++, t -= step) { const e1 = elongation(new Date(t)), e0 = elongation(new Date(t - step)); if (e0 > 300 && e1 < 60 && e1 < e0 - 180 + 360) return new Date(t - step / 2); }
  return new Date(d.getTime() - 14 * 86_400_000);
}
export function lunarMonth(d: Date): string { const nm = previousNewMoon(d); return MONTHS[(solarRashi(nm) + 1) % 12]; }

const IST = "Asia/Kolkata";
/** The instant of `hh:mm` India time on the calendar day (YYYY-MM-DD) in IST. */
export const istAt = (day: string, hh = 6, mm = 0) => new Date(`${day}T${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:00+05:30`);
export const istDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: IST });
export const addDays = (day: string, n: number) => istDay(new Date(istAt(day, 12).getTime() + n * 86_400_000));
export const weekday = (day: string) => istAt(day, 12).toLocaleDateString("en-US", { timeZone: IST, weekday: "long" });

const YOGA = ["Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarma", "Dhriti", "Shula", "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana", "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti"];
const yogaIndex = (d: Date) => Math.floor(norm(sunLongitude(d) + moonLongitude(d) - 2 * ayanamsa(d)) / (360 / 27));
export const yoga = (d: Date) => YOGA[yogaIndex(d)];
const MOVABLE = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"];
/** Half-tithi. 60 in a lunar month: one fixed at the start, seven that repeat eight times, three fixed at the end. */
export function karana(d: Date): string {
  const k = Math.floor(elongation(d) / 6);
  return k === 0 ? "Kimstughna" : k >= 57 ? ["Shakuni", "Chatushpada", "Naga"][k - 57] : MOVABLE[(k - 1) % 7];
}

export const PLACE = { name: "Mumbai", lat: 19.076, lon: 72.8777 };
/** Sunrise and sunset (NOAA's approximation, good to a couple of minutes). */
export function sunTimes(day: string, place: { lat: number; lon: number } = PLACE): { sunrise: Date; sunset: Date } {
  const noon = istAt(day, 12), T = (jd(noon) - 2451545) / 36525;
  const L = sunLongitude(noon), e = rad(23.439291 - 0.0130042 * T);
  const dec = Math.asin(Math.sin(e) * Math.sin(rad(L)));
  const ra = (Math.atan2(Math.cos(e) * Math.sin(rad(L)), Math.cos(rad(L))) * 180) / Math.PI;
  const eot = ((norm(280.46646 + 36000.76983 * T - ra + 180) - 180) * 4); // minutes
  const H = (Math.acos((Math.sin(rad(-0.833)) - Math.sin(rad(place.lat)) * Math.sin(dec)) / (Math.cos(rad(place.lat)) * Math.cos(dec))) * 180) / Math.PI;
  const solarNoon = Date.parse(`${day}T12:00:00Z`) - (place.lon * 4 + eot) * 60_000;
  return { sunrise: new Date(solarNoon - H * 240_000), sunset: new Date(solarNoon + H * 240_000) };
}

/** When the value read at `from` next changes (within 2 days), to the minute. */
function changesAt(from: Date, value: (d: Date) => number | string): Date {
  const first = value(from); let lo = from.getTime(), hi = lo;
  while (hi - from.getTime() < 2 * 86_400_000 && value(new Date(hi)) === first) { lo = hi; hi += 3_600_000; }
  while (hi - lo > 60_000) { const mid = (lo + hi) / 2; if (value(new Date(mid)) === first) lo = mid; else hi = mid; }
  return new Date(hi);
}

/** The five limbs (tithi, vara, nakshatra, yoga, karana) at Mumbai sunrise, with the day's timings. */
export function panchang(day: string) {
  const { sunrise, sunset } = sunTimes(day), tn = tithiName(tithiNumber(sunrise));
  const length = sunset.getTime() - sunrise.getTime();
  const part = (i: number, of: number) => ({ from: new Date(sunrise.getTime() + (length * i) / of), to: new Date(sunrise.getTime() + (length * (i + 1)) / of) });
  const wd = weekday(day);
  // Rahu Kalam is one eighth of the daylight, which eighth depending on the weekday
  const rahu: Record<string, number> = { Sunday: 7, Monday: 1, Tuesday: 6, Wednesday: 4, Thursday: 5, Friday: 3, Saturday: 2 };
  return {
    vara: wd, tithi: `${tn.paksha} ${tn.name}`, tithiEnds: changesAt(sunrise, tithiNumber),
    nakshatra: nakshatra(sunrise), nakshatraEnds: changesAt(sunrise, nakshatra),
    yoga: yoga(sunrise), yogaEnds: changesAt(sunrise, yoga),
    karana: karana(sunrise), karanaEnds: changesAt(sunrise, (d) => Math.floor(elongation(d) / 6)),
    sunrise, sunset, rahuKalam: part(rahu[wd], 8), abhijit: wd === "Wednesday" ? null : part(7, 15),
  };
}

export type DayInfo = { skipped: Pick<DayInfo, "tithi" | "tithiName" | "paksha" | "index"> | null; yoga: string; karana: string; day: string; weekday: string; tithi: number; tithiName: string; paksha: "Shukla" | "Krishna"; index: number; pradoshTithi: number; nakshatra: string; lunarMonth: string; rashi: string; sankrantiToday: boolean };
export function dayInfo(day: string): DayInfo {
  const rise = sunTimes(day).sunrise, t = tithiNumber(rise), tn = tithiName(t);
  const r6 = solarRashi(istAt(day, 6)), r6next = solarRashi(istAt(addDays(day, 1), 6));
  // a short tithi can begin after one sunrise and end before the next; it still belongs to this day
  const gap = (tithiNumber(sunTimes(addDays(day, 1)).sunrise) - t + 30) % 30, s = (t % 30) + 1, sn = tithiName(s);
  const skipped = gap === 2 ? { tithi: s, tithiName: sn.name, paksha: sn.paksha, index: sn.index } : null;
  return { skipped, yoga: yoga(rise), karana: karana(rise), day, weekday: weekday(day), tithi: t, tithiName: tn.name, paksha: tn.paksha, index: tn.index, pradoshTithi: tithiNumber(istAt(day, 18, 30)), nakshatra: nakshatra(rise), lunarMonth: lunarMonth(istAt(day, 6)), rashi: RASHI[r6], sankrantiToday: r6 !== r6next };
}
