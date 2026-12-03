// Build-time import of scripts/content-seed.json into the DATABASE_URL database. Skips rows that already exist.
import { existsSync, readFileSync } from "node:fs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
if (!existsSync("scripts/content-seed.json")) { console.log("no content seed; skipping"); process.exit(0); }
const d = JSON.parse(readFileSync("scripts/content-seed.json", "utf8"));
const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
const fix = (rows: Record<string, unknown>[]) => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === "string" && iso.test(v) ? new Date(v) : v])));
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const steps: [string, (r: never[]) => Promise<{ count: number }>][] = [
  ["category", (r) => db.category.createMany({ data: r, skipDuplicates: true })],
  ["city", (r) => db.city.createMany({ data: r, skipDuplicates: true })],
  ["service", (r) => db.service.createMany({ data: r, skipDuplicates: true })],
  ["priceEstimate", (r) => db.priceEstimate.createMany({ data: r, skipDuplicates: true })],
  ["knowledgeArticle", (r) => db.knowledgeArticle.createMany({ data: r, skipDuplicates: true })],
  ["festival", (r) => db.festival.createMany({ data: r, skipDuplicates: true })],
  ["sevaCause", (r) => db.sevaCause.createMany({ data: r, skipDuplicates: true })],
  ["legalPage", (r) => db.legalPage.createMany({ data: r, skipDuplicates: true })],
  ["companySettings", (r) => db.companySettings.createMany({ data: r, skipDuplicates: true })],
  ["mediaAsset", (r) => db.mediaAsset.createMany({ data: r, skipDuplicates: true })],
];
for (const [k, w] of steps) {
  const rows = fix(d[k] ?? []); let n = 0;
  for (let i = 0; i < rows.length; i += 200) n += (await w(rows.slice(i, i + 200) as never[])).count;
  console.log(`import ${k}: ${rows.length} rows, ${n} new`);
}
await db.$disconnect();
