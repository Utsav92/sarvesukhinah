import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { siteUrl } from "@/lib/site";

// Lists only content that is genuinely public: PUBLISHED services, active cities.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = siteUrl();
  const [services, cities] = await Promise.all([
    db.service.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } }),
    db.city.findMany({ where: { active: true, listed: true }, select: { slug: true } }),
  ]);
  const legal = await db.legalPage.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true } });
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/services`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/library`, changeFrequency: "monthly", priority: 0.5 },
    ...services.map((s) => ({ url: `${base}/services/${s.slug}`, lastModified: s.updatedAt, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...cities.map((c) => ({ url: `${base}/cities/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...legal.map((l) => ({ url: `${base}/legal/${l.slug}`, lastModified: l.updatedAt, changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
