// Dumps catalogue content (no users/bookings/payments) from the local DB to scripts/content-seed.json.
import "dotenv/config";
import { writeFileSync } from "node:fs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const p = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const out = {
  category: await p.category.findMany(), city: await p.city.findMany({ where: { OR: [{ listed: true }, { slug: { startsWith: "online-" } }] } }) /* the rest come from scripts/import-cities.mts */, service: await p.service.findMany(),
  priceEstimate: await p.priceEstimate.findMany(), knowledgeArticle: await p.knowledgeArticle.findMany(),
  festival: await p.festival.findMany(), sevaCause: await p.sevaCause.findMany(), legalPage: await p.legalPage.findMany(),
  companySettings: await p.companySettings.findMany(),
  mediaAsset: (await p.mediaAsset.findMany({ where: { approval: "APPROVED" } })).map((m) => ({ ...m, mime: "image/webp" })), // files are stored as WebP renditions (see upload-approved-media)
};
writeFileSync("scripts/content-seed.json", JSON.stringify(out, (_k, v) => (typeof v === "bigint" ? Number(v) : v)));
for (const [k, v] of Object.entries(out)) console.log(k, v.length);
await p.$disconnect();
