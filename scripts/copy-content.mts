// Copies the site's CONTENT (catalogue, descriptions, prices, cities, festivals, causes, legal drafts, settings, and optionally
// images metadata) from your local database into another database, e.g. the production one. It never copies customers, pandits,
// bookings, payments or messages. Safe to re-run: rows that already exist are skipped.
//
//   TARGET_DATABASE_URL='postgresql://…production…' npx tsx scripts/copy-content.mts [--with-media]
//
// Use --with-media only AFTER the image files are in the production bucket (scripts/migrate-storage.mts), otherwise the
// site would point at images that don't exist there yet.
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const target = process.env.TARGET_DATABASE_URL;
if (!target) { console.error("Set TARGET_DATABASE_URL to the production connection string."); process.exit(1); }
if (target === process.env.DATABASE_URL) { console.error("TARGET_DATABASE_URL is the same as DATABASE_URL; nothing to copy."); process.exit(1); }
const mk = (url: string) => new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
const src = mk(process.env.DATABASE_URL!), dst = mk(target);
const withMedia = process.argv.includes("--with-media");

type Table = { name: string; read: () => Promise<Record<string, unknown>[]>; write: (rows: never[]) => Promise<{ count: number }> };
const tables: Table[] = [
  { name: "Category", read: () => src.category.findMany(), write: (r) => dst.category.createMany({ data: r, skipDuplicates: true }) },
  { name: "City", read: () => src.city.findMany(), write: (r) => dst.city.createMany({ data: r, skipDuplicates: true }) },
  { name: "Service", read: () => src.service.findMany(), write: (r) => dst.service.createMany({ data: r, skipDuplicates: true }) },
  { name: "PriceEstimate", read: () => src.priceEstimate.findMany(), write: (r) => dst.priceEstimate.createMany({ data: r, skipDuplicates: true }) },
  { name: "KnowledgeArticle", read: () => src.knowledgeArticle.findMany(), write: (r) => dst.knowledgeArticle.createMany({ data: r, skipDuplicates: true }) },
  { name: "Festival", read: () => src.festival.findMany(), write: (r) => dst.festival.createMany({ data: r, skipDuplicates: true }) },
  { name: "SevaCause", read: () => src.sevaCause.findMany(), write: (r) => dst.sevaCause.createMany({ data: r, skipDuplicates: true }) },
  { name: "LegalPage", read: () => src.legalPage.findMany(), write: (r) => dst.legalPage.createMany({ data: r, skipDuplicates: true }) },
  { name: "CompanySettings", read: () => src.companySettings.findMany(), write: (r) => dst.companySettings.createMany({ data: r, skipDuplicates: true }) },
  ...(withMedia ? [{ name: "MediaAsset (approved)", read: () => src.mediaAsset.findMany({ where: { approval: "APPROVED" } }), write: (r: never[]) => dst.mediaAsset.createMany({ data: r, skipDuplicates: true }) } as Table] : []),
];
for (const t of tables) {
  const rows = await t.read();
  let copied = 0;
  for (let i = 0; i < rows.length; i += 200) copied += (await t.write(rows.slice(i, i + 200) as never[])).count;
  console.log(`${t.name.padEnd(24)} ${rows.length} in local, ${copied} newly copied`);
}
await src.$disconnect(); await dst.$disconnect();
