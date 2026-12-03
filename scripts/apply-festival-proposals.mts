// Idempotent: for festivals with NO date yet, fill in the proposed next date as UNCONFIRMED (data/festival-proposals.json). An admin must
// check it against an official panchang and tick Confirmed; no invitation or digest uses an unconfirmed date. Never overwrites a date.
import { readFileSync } from "node:fs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const prop = JSON.parse(readFileSync("data/festival-proposals.json", "utf8")) as Record<string, { next: string | null }>;
let n = 0;
for (const [slug, p] of Object.entries(prop)) {
  if (!p.next) continue;
  const r = await db.festival.updateMany({ where: { slug, date: null, confirmed: false }, data: { date: new Date(`${p.next}T00:00:00Z`) } });
  n += r.count;
}
console.log(`festival proposals: ${n} unconfirmed dates filled in`);
await db.$disconnect();
