import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { CATALOGUE, CITIES, PUBLISHED_COPY } from "./catalogue";
import { importPrices } from "./import-prices";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function main() {
  await prisma.companySettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  for (const [slug, name, state] of CITIES)
    await prisma.city.upsert({ where: { slug }, update: {}, create: { slug, name, state } });

  let sort = 0, count = 0;
  const seen = new Set<string>();
  for (const [catSlug, cat] of Object.entries(CATALOGUE)) {
    const category = await prisma.category.upsert({ where: { slug: catSlug }, update: { title: cat.title, sort: sort++ }, create: { slug: catSlug, title: cat.title, sort } });
    for (const [title, ...aliases] of cat.items) {
      let slug = slugify(title);
      if (seen.has(slug)) slug = `${slug}-${catSlug}`;
      seen.add(slug);
      const copy = PUBLISHED_COPY[title];
      const data = {
        title, aliases, categoryId: category.id,
        isPackage: /package/i.test(title),
        summary: copy?.summary ?? "Description pending editorial review.",
        significance: copy?.significance ?? null,
        samagri: copy?.samagri ?? [],
        status: copy ? ("PUBLISHED" as const) : ("DRAFT" as const),
      };
      await prisma.service.upsert({ where: { slug }, update: data, create: { canonicalId: "SVC-" + slug.toUpperCase(), slug, ...data } });
      count++;
    }
  }
  console.log(`Seeded ${count} services, ${CITIES.length} cities.`);
  const r = await importPrices(prisma);
  console.log(`Imported ${r.rows} indicative price rows (${r.createdNew.length} new draft services, ${r.samagriApplied} samagri budgets).`);
}
main().finally(() => prisma.$disconnect());
