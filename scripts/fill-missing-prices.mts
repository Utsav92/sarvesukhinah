// Gives every ceremony that has no listed price the median range of its category (falls back to all categories).
// These are platform-set listed prices, editable later in admin; the pandit's quote still confirms the final amount.
// Usage: npx tsx scripts/fill-missing-prices.mts   (idempotent: only touches ceremonies with no numeric price)
import "dotenv/config";
import { db } from "../src/lib/db";
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const r100 = (p: number) => Math.round(p / 10000) * 10000; // nearest ₹100
const un = await db.service.findMany({ where: { indicative: { none: { minPaise: { not: null } } } }, select: { id: true, title: true, categoryId: true } });
const base = { component: "PANDIT_FEE", minPaise: { not: null }, maxPaise: { not: null }, openEnded: false } as const;
let n = 0;
for (const s of un) {
  let rows = await db.priceEstimate.findMany({ where: { ...base, service: { categoryId: s.categoryId } }, select: { minPaise: true, maxPaise: true } });
  if (rows.length < 3) rows = await db.priceEstimate.findMany({ where: base, select: { minPaise: true, maxPaise: true } });
  const lo = r100(med(rows.map((r) => r.minPaise!))), hi = Math.max(r100(med(rows.map((r) => r.maxPaise!))), lo + 10000);
  await db.priceEstimate.upsert({ where: { serviceId_component_variant: { serviceId: s.id, component: "PANDIT_FEE", variant: "" } }, update: { minPaise: lo, maxPaise: hi, source: "category-median" }, create: { serviceId: s.id, component: "PANDIT_FEE", variant: "", minPaise: lo, maxPaise: hi, source: "category-median" } });
  n++;
}
console.log(`filled ${n}; still unpriced: ${await db.service.count({ where: { indicative: { none: { minPaise: { not: null } } } } })}`);
await db.$disconnect();
