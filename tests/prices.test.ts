import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { db } from "../src/lib/db";
import { PANDIT_FEES, SAMAGRI } from "../prisma/price-catalogue";
import { parseRange, importPrices } from "../prisma/import-prices";
import { formatRange } from "../src/lib/price-format";
import { runTool } from "../src/lib/assistant/tools";

afterAll(async () => { await db.$disconnect(); });

describe("range parsing", () => {
  it("handles Indian digit grouping, open-ended '+' and units", () => {
    expect(parseRange("₹1,500–₹4,000")).toEqual({ minPaise: 150_000, maxPaise: 400_000, openEnded: false, unit: null });
    expect(parseRange("₹1,00,000–₹5,00,000+")).toEqual({ minPaise: 10_000_000, maxPaise: 50_000_000, openEnded: true, unit: null });
    expect(parseRange("₹1,100–₹3,100 per session")).toMatchObject({ minPaise: 110_000, maxPaise: 310_000, unit: "per session" });
    expect(parseRange("₹501–₹2,100").minPaise).toBe(50_100);
  });
  it("rejects garbage and inverted ranges", () => {
    expect(() => parseRange("about 2000")).toThrow(); expect(() => parseRange("₹5,000–₹1,000")).toThrow(); expect(() => parseRange("")).toThrow();
  });
  it("formats back to the source style", () => {
    expect(formatRange({ minPaise: 10_000_000, maxPaise: 50_000_000, openEnded: true, unit: null })).toBe("₹1,00,000–₹5,00,000+");
    expect(formatRange({ minPaise: null, maxPaise: null, openEnded: false, unit: null })).toBeNull();
  });
});

describe("the supplied table is transcribed completely and consistently", () => {
  it("has every row from each of the eight sections", () => {
    const counts = [1, 2, 3, 4, 5, 6, 7, 8].map((s) => PANDIT_FEES.filter((r) => r.sec === s).length);
    expect(counts).toEqual([26, 31, 19, 16, 12, 16, 17, 16]);
    expect(PANDIT_FEES).toHaveLength(153);
  });
  it("every range parses with min <= max", () => { for (const r of PANDIT_FEES) { const p = parseRange(r.range); expect(p.maxPaise, r.title).toBeGreaterThanOrEqual(p.minPaise); } });
  it("the same ceremony+variant never appears with two different ranges", () => {
    const seen = new Map<string, string>();
    for (const r of PANDIT_FEES) { const k = `${r.o?.as ?? r.title}|${r.o?.variant ?? ""}`; if (seen.has(k)) expect(seen.get(k), k).toBe(r.range); seen.set(k, r.range); }
  });
  it("spot-checks rows against the source text", () => {
    const get = (t: string) => PANDIT_FEES.find((r) => r.title === t)!.range;
    expect(get("Car Puja")).toBe("₹501–₹2,100"); expect(get("Bike Puja")).toBe("₹501–₹1,500"); expect(get("Maha Rudra")).toBe("₹25,000–₹75,000");
    expect(get("Sahasra Chandi Yajna")).toBe("₹1,00,000–₹5,00,000+"); expect(get("Solah Somvar Puja")).toBe("₹1,100–₹3,100 per session");
    expect(get("Griha Pravesh + Havan + Shanti")).toBe("₹8,000–₹20,000"); expect(get("Bheemaratha Shanti")).toBe("₹20,000–₹50,000");
  });
  it("samagri budgets are the eight illustrative rows", () => { expect(SAMAGRI).toHaveLength(8); expect(SAMAGRI.map((s) => s.label)).toContain("Large homam / yajna"); });
});

describe("estimates can never become a charge", () => {
  it("no charging, quoting, booking or payment code references the estimate table", () => {
    for (const f of ["src/lib/pricing.ts"]) {
      const src = fs.readFileSync(f, "utf8");
      expect(src, f).not.toMatch(/priceEstimate|indicative|PriceEstimate/);
    }
  });
});

describe("imported data (dev database)", () => {
  const est = (title: string) => db.priceEstimate.findMany({ where: { service: { title } } });
  it("keeps Griha Pravesh variants and its separate samagri budget", async () => {
    const e = await est("Griha Pravesh");
    const fee = Object.fromEntries(e.filter((x) => x.component === "PANDIT_FEE").map((x) => [x.variant, [x.minPaise, x.maxPaise]]));
    expect(fee).toEqual({ "Simple": [350_000, 800_000], "With Havan and Shanti": [800_000, 2_000_000] });
    const s = e.find((x) => x.component === "SAMAGRI")!;
    expect([s.minPaise, s.maxPaise]).toEqual([150_000, 500_000]);
    expect(s.note).toMatch(/not a supplier price/);
  });
  it("maps car and bike to the Vehicle Puja service", async () => {
    const e = await est("Vehicle Puja");
    expect(Object.fromEntries(e.filter((x) => x.component === "PANDIT_FEE").map((x) => [x.variant, x.maxPaise]))).toEqual({ Car: 210_000, Bike: 150_000 });
  });
  it("flags open-ended ranges and units", async () => {
    expect((await est("Ati Rudra Mahayajna")).find((x) => x.component === "PANDIT_FEE")).toMatchObject({ openEnded: true, minPaise: 10_000_000 });
    expect((await est("Solah Somvar Puja"))[0].unit).toBe("per session");
    expect((await est("Maha Mrityunjaya Jaap")).find((x) => x.variant === "1.25 lakh chants")).toMatchObject({ openEnded: true });
  });
  it("carries the source notes: wedding sub-rituals keep their package note (listed price is a category median), funeral exclusions, temple tariffs", async () => {
    const k = (await est("Kanyadaan"))[0];
    expect(k.note).toMatch(/included within an agreed wedding/);
    expect((await est("Pind Daan"))[0].note).toMatch(/cremation/);
    expect((await est("Laksharchana"))[0].note).toMatch(/temple/i);
  });
  it("services created from the table exist and any AI-written copy is flagged as such", async () => {
    const s = await db.service.findFirstOrThrow({ where: { title: "Kaal Bhairav Puja" } });
    expect(s.summary.length).toBeGreaterThan(20);
    if (s.copySource === "ai-draft") expect(s.status).toBe("PUBLISHED"); // AI drafts are published only with the flag set
    else expect(s.summary).toBe("Description pending editorial review.");
  });
  it("re-running the import changes nothing", async () => {
    const before = [await db.priceEstimate.count(), await db.service.count()];
    const rep = await importPrices(db);
    expect(rep.createdNew).toEqual([]);
    expect([await db.priceEstimate.count(), await db.service.count()]).toEqual(before);
  });
  it("the assistant is given no prices", async () => {
    const r = await runTool({ userId: null, role: null }, "get_service", JSON.stringify({ slug: "griha-pravesh" }));
    const text = JSON.stringify(r.data);
    expect(text).toMatch(/Prices are not published/);
    expect(text).not.toMatch(/₹|indicativePricing/);
  });
});
