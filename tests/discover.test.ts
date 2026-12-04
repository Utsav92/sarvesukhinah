import { describe, it, expect, afterAll } from "vitest";
import { db } from "../src/lib/db";
import { discover, becauseYouViewed, sensitive, seasonal } from "../src/lib/discover";
import { addDays } from "../src/lib/panchang";
import neighbours from "../src/data/ceremony-neighbours.json";

const items = (await db.service.findMany({ where: { status: "PUBLISHED" }, include: { category: true } })).map((s) => ({ slug: s.slug, title: s.title, category: s.category.slug, categoryTitle: s.category.title }));
afterAll(async () => { await db.$disconnect(); });

describe("more for you", () => {
  it("the model's file covers the published ceremonies", () => {
    expect(items.filter((i) => !(i.slug in neighbours))).toEqual([]);
  });
  it("gives four different picks that change daily, and over 150 days offers every suitable ceremony", () => {
    const seen = new Set<string>(); let last = "";
    for (let d = 0; d < 150; d++) {
      const p = discover(addDays("2026-12-04", d), items, ["hanuman-puja"]);
      expect(new Set(p.map((x) => x.slug)).size).toBe(4);
      expect(p.some((x) => x.slug === "hanuman-puja")).toBe(false);
      const now = p.map((x) => x.slug).join(); expect(now).not.toBe(last); last = now;
      p.forEach((x) => seen.add(x.slug));
    }
    expect(items.filter((i) => !sensitive(i.slug, i.category) && !seasonal(i.slug, i.category) && i.slug !== "hanuman-puja" && !seen.has(i.slug))).toEqual([]);
  });
  it("never offers death or ancestor rites, nor weddings and housewarming when the calendar cautions", () => {
    for (let d = 0; d < 150; d++) {
      const p = discover(addDays("2026-12-04", d), items, ["annual-shraddha"], { avoidBeginnings: true });
      for (const x of p) { const i = items.find((y) => y.slug === x.slug)!; expect(sensitive(i.slug, i.category) || seasonal(i.slug, i.category)).toBe(false); expect(["wedding", "house"]).not.toContain(i.category); }
    }
  });
  it("follows what the visitor looked at, and ignores unknown or sensitive entries", () => {
    const p = becauseYouViewed("2026-12-04", items, ["griha-pravesh"], []);
    expect(p).toHaveLength(4); expect(p.every((x) => x.why === "Because you looked at Griha Pravesh" || x.why.startsWith("Because you looked at"))).toBe(true);
    expect(becauseYouViewed("2026-12-04", items, ["nonsense", "annual-shraddha"], [])).toEqual([]);
  });
});
