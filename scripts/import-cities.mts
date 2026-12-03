// Idempotent: adds every state / region and city (places with 5,000+ people) of India, the United States and the United Kingdom
// from data/cities.json (derived from GeoNames, CC BY 4.0, https://www.geonames.org) so customers can pick them from dropdowns.
// Existing rows (the featured cities and the "Online" hubs) are kept as they are. US/UK places are online-ceremony locations.
import { readFileSync } from "node:fs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const data = JSON.parse(readFileSync("data/cities.json", "utf8")) as Record<string, Record<string, string[]>>;
const slug = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const have = await db.city.findMany({ select: { slug: true, name: true, country: true } });
const slugs = new Set(have.map((c) => c.slug));
const rows: { slug: string; name: string; state: string; country: string; isOnline: boolean; active: boolean; listed: boolean }[] = [];
for (const [country, states] of Object.entries(data)) for (const [state, names] of Object.entries(states)) for (const name of names) {
  const s = `${slug(name)}-${slug(state)}`;
  if (!s || slugs.has(s)) continue;
  if (have.some((c) => c.country === country && c.name.toLowerCase() === name.toLowerCase() && (c.slug === slug(name)))) continue; // e.g. "mumbai" already featured
  slugs.add(s); rows.push({ slug: s, name, state, country, isOnline: country !== "IN", active: true, listed: false });
}
let n = 0;
for (let i = 0; i < rows.length; i += 1000) n += (await db.city.createMany({ data: rows.slice(i, i + 1000), skipDuplicates: true })).count;
console.log(`cities: ${rows.length} candidates, ${n} added`);
await db.$disconnect();
