import { describe, it, expect, afterAll } from "vitest";
import { db } from "../src/lib/db";
import { panchang, elongation, tithiNumber, tithiName, lunarMonth, dayInfo, addDays, istDay, nakshatra, solarRashi, sunLongitude } from "../src/lib/panchang";
import { recommendFor, upcomingDays, nextFavourableDays } from "../src/lib/recommend";

const near = (deg: number, target: number, tol: number) => Math.abs(((deg - target + 540) % 360) - 180) <= tol;

describe("astronomy against known moments", () => {
  it("new moon 6 Jan 2000 18:14 UTC and full moon 21 Jan 2000 04:40 UTC", () => {
    expect(near(elongation(new Date("2000-01-06T18:14:00Z")), 0, 1.5)).toBe(true);
    expect(near(elongation(new Date("2000-01-21T04:40:00Z")), 180, 1.5)).toBe(true);
  });
  it("2026: new moon on 9 Nov and full moon on 24 Nov", () => {
    expect(near(elongation(new Date("2026-11-09T07:00:00Z")), 0, 4)).toBe(true);
    expect(near(elongation(new Date("2026-11-24T15:00:00Z")), 180, 4)).toBe(true);
  });
  it("Sun is at the equinox point on 20 March 2026 (tropical 0°) and the sidereal sign lags by the ayanamsa", () => {
    expect(near(sunLongitude(new Date("2026-03-20T14:46:00Z")), 0, 0.1)).toBe(true);
    expect(solarRashi(new Date("2026-03-20T14:46:00Z"))).toBe(11);   // still Meena; Sun enters Mesha (Sankranti) about 14 April
    expect(solarRashi(new Date("2026-04-20T06:00:00Z"))).toBe(0);
  });
  it("Diwali 2026 evening (8 Nov) falls on Amavasya", () => { expect(tithiNumber(new Date("2026-11-08T13:00:00Z"))).toBe(30); });
});

describe("panchang fields", () => {
  it("names tithis and pakshas", () => {
    expect(tithiName(1)).toMatchObject({ name: "Pratipada", paksha: "Shukla" });
    expect(tithiName(11)).toMatchObject({ name: "Ekadashi", paksha: "Shukla", index: 11 });
    expect(tithiName(15)).toMatchObject({ name: "Purnima" }); expect(tithiName(30)).toMatchObject({ name: "Amavasya", paksha: "Krishna" });
    expect(tithiName(26)).toMatchObject({ name: "Ekadashi", paksha: "Krishna", index: 11 });
  });
  it("amanta lunar month: Navratri (Ashwin) starts after the October new moon; Diwali day is still Ashwin, the next day Kartika", () => {
    expect(lunarMonth(new Date("2026-10-15T00:30:00Z"))).toBe("Ashwin");
    expect(lunarMonth(new Date("2026-11-08T00:30:00Z"))).toBe("Ashwin");
    expect(lunarMonth(new Date("2026-11-12T00:30:00Z"))).toBe("Kartika");
    expect(lunarMonth(new Date("2026-08-15T00:30:00Z"))).toBe("Shravana");
  });
  it("day info is complete and deterministic; weekday is in India time", () => {
    const a = dayInfo("2026-11-07"), b = dayInfo("2026-11-07");
    expect(a).toEqual(b); expect(a.weekday).toBe("Saturday");
    expect(typeof a.nakshatra).toBe("string"); expect(nakshatra(new Date("2026-11-07T00:30:00Z")).length).toBeGreaterThan(3);
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01"); expect(istDay(new Date("2026-11-07T20:00:00Z"))).toBe("2026-11-08");
  });
  it("each lunar month has about one purnima and one amavasya in the next 30 days", () => {
    const days = upcomingDays("2026-11-01", 30), labels = days.flatMap((d) => d.labels);
    expect(labels.filter((l) => l.startsWith("Purnima")).length).toBeGreaterThanOrEqual(1); expect(labels.filter((l) => l.startsWith("Amavasya")).length).toBeGreaterThanOrEqual(1);
    expect(labels.filter((l) => l === "Ekadashi").length).toBeGreaterThanOrEqual(2); expect(labels.filter((l) => l === "Ekadashi").length).toBeLessThanOrEqual(3);
  });
});

describe("the five limbs for Mumbai, against published panchangs for 4 December 2026", () => {
  const p = panchang("2026-12-04");
  const minutes = (d: Date, iso: string) => Math.abs(d.getTime() - Date.parse(iso)) / 60_000;
  it("names", () => { expect(p).toMatchObject({ vara: "Friday", tithi: "Krishna Ekadashi", nakshatra: "Hasta", yoga: "Ayushman", karana: "Bava" }); });
  it("sunrise and sunset within 3 minutes, tithi and nakshatra end within 45", () => {
    expect(minutes(p.sunrise, "2026-12-04T06:57:00+05:30")).toBeLessThan(3); expect(minutes(p.sunset, "2026-12-04T17:59:00+05:30")).toBeLessThan(3);
    expect(minutes(p.tithiEnds, "2026-12-04T23:45:00+05:30")).toBeLessThan(45); expect(minutes(p.nakshatraEnds, "2026-12-04T10:21:00+05:30")).toBeLessThan(45);
  });
});

describe("recommendations", () => {
  const fests: string[] = [];
  afterAll(async () => { await db.festival.deleteMany({ where: { id: { in: fests } } }); await db.$disconnect(); });
  it("an amavasya day suggests ancestor rites, with the reason", async () => {
    const day = upcomingDays("2026-11-01", 30).find((d) => d.labels.some((l) => l.startsWith("Amavasya")))!.day;
    const { recs, info } = await recommendFor(day, { limit: 12, withinDays: 0 });
    expect(info.index).toBe(15);
    const t = recs.find((r) => r.slug === "tarpan" || r.slug === "pitru-paksha-shraddha");
    expect(t).toBeTruthy(); expect(t!.reasons.some((r) => /Amavasya/.test(r.title))).toBe(true);
  });
  it("an ekadashi day suggests the ekadashi vrat puja; results are published ceremonies, sorted by score", async () => {
    const day = upcomingDays("2026-11-01", 30).find((d) => d.labels.includes("Ekadashi"))!.day;
    const { recs } = await recommendFor(day, { limit: 12, withinDays: 0 });
    expect(recs.some((r) => r.slug === "ekadashi-vrat-puja")).toBe(true);
    expect(recs.every((r) => r.reasons.length > 0 && r.title)).toBe(true);
    expect(recs.map((r) => r.score)).toEqual([...recs.map((r) => r.score)].sort((a, b) => b - a));
    const pub = await db.service.findMany({ where: { slug: { in: recs.map((r) => r.slug) }, status: "PUBLISHED" } });
    expect(pub).toHaveLength(recs.length);
  });
  it("a confirmed festival ranks its ceremonies first; an unconfirmed one is ignored", async () => {
    const day = "2026-11-02", date = new Date("2026-11-04T00:00:00Z");
    const ok = await db.festival.create({ data: { slug: `rc-${Date.now()}-a`, name: "Rec Fest", confirmed: true, active: true, date, blurb: "A blessed day.", serviceSlugs: ["griha-pravesh"] } });
    const no = await db.festival.create({ data: { slug: `rc-${Date.now()}-b`, name: "Rec Unconfirmed", confirmed: false, active: true, date, serviceSlugs: ["laghu-rudra"] } });
    fests.push(ok.id, no.id);
    const { recs } = await recommendFor(day, { limit: 12 });
    expect(recs[0].slug).toBe("griha-pravesh"); expect(recs[0].reasons[0]).toMatchObject({ kind: "festival" });
    expect(recs.some((r) => r.slug === "laghu-rudra" && r.reasons.some((x) => x.kind === "festival"))).toBe(false);
  });
  it("what applies today leads, so the suggestions change from day to day", async () => {
    const week = await Promise.all(Array.from({ length: 7 }, (_, i) => recommendFor(addDays("2026-12-04", i), { limit: 4 })));
    const sets = week.map((w) => w.recs.map((r) => r.slug).join());
    sets.slice(1).forEach((s, i) => expect(s).not.toBe(sets[i]));
    expect(week[0].recs[0].slug).toBe("ekadashi-vrat-puja"); // 4 December 2026 is Ekadashi
  });
  it("a calculated festival date appears and says it is calculated", async () => {
    const { recs } = await recommendFor("2027-02-11", { limit: 4 });
    expect(recs[0].reasons[0]).toMatchObject({ kind: "festival", title: "Vasant Panchami today" });
    expect(recs[0].reasons[0].detail).toMatch(/calculated/);
  });
  it("never promises outcomes", async () => {
    const { recs, notes } = await recommendFor("2026-12-20", { limit: 12 });
    const text = JSON.stringify([recs, notes]);
    expect(text).not.toMatch(/guarantee|will bring|ensure|assured|cure|remov(e|es) (all )?(sin|problem)/i);
    expect(notes.some((n) => n.kind === "avoid")).toBe(true);   // Pausha/Kharmas note around late December
  });
  it("favourable days for a ceremony come from the moon's phase", () => {
    const f = nextFavourableDays("ekadashi-vrat-puja", "2026-11-01", 40, 3);
    expect(f.length).toBe(3); expect(f.every((x) => /Ekadashi/.test(x.title))).toBe(true);
    expect(nextFavourableDays("no-such-slug", "2026-11-01", 40)).toEqual([]);
  });
});
