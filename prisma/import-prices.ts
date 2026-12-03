import type { PrismaClient } from "../src/generated/prisma/client";
import { PANDIT_FEES, SAMAGRI, SAMAGRI_NOTE, SECTION_NOTES, INCLUDED_IN_WEDDING, INCLUDED_NOTE, ALIAS_REMOVALS, type Row } from "./price-catalogue";

/** "₹1,00,000–₹5,00,000+ per session" -> paise. Indian digit grouping handled by stripping commas. */
export function parseRange(text: string) {
  const m = /^₹\s*([\d,]+)\s*[–-]\s*₹\s*([\d,]+)(\+)?(?:\s+(.+))?$/.exec(text.trim());
  if (!m) throw new Error(`Unparseable price range: ${text}`);
  const rupees = (s: string) => Number(s.replace(/,/g, ""));
  const min = rupees(m[1]) * 100, max = rupees(m[2]) * 100;
  if (!(min > 0 && max >= min)) throw new Error(`Invalid range: ${text}`);
  return { minPaise: min, maxPaise: max, openEnded: !!m[3], unit: m[4] ?? null };
}

const norm = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "");
const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const SEC_CAT: Record<Row["sec"], (t: string) => string> = {
  1: (t) => (/ganesh|ganapati/i.test(t) ? "ganesh" : /shiv|rudra|bhairav|somvar|mrityunjaya/i.test(t) ? "shiva" : "vishnu"),
  2: (t) => (/karwa|vishwakarma|ayudha|diwali|dhanteras/i.test(t) ? "festival" : "devi"),
  3: () => "navagraha", 4: () => "samskara", 5: () => "wedding", 6: (t) => (/bhoomi|bhumi|vastu|kalash|griha/i.test(t) ? "house" : "business"), 7: () => "south", 8: () => "funeral",
};

export type ImportReport = { rows: number; matchedExisting: number; createdNew: string[]; samagriApplied: number; samagriUnmapped: string[]; aliasesRemoved: number; missingTargets: string[] };

export async function importPrices(db: PrismaClient): Promise<ImportReport> {
  const rep: ImportReport = { rows: 0, matchedExisting: 0, createdNew: [], samagriApplied: 0, samagriUnmapped: [], aliasesRemoved: 0, missingTargets: [] };

  for (const a of ALIAS_REMOVALS) {
    const s = await db.service.findFirst({ where: { title: a.service } });
    if (s?.aliases.includes(a.alias)) { await db.service.update({ where: { id: s.id }, data: { aliases: s.aliases.filter((x) => x !== a.alias) } }); rep.aliasesRemoved++; }
  }

  const services = await db.service.findMany({ select: { id: true, title: true, aliases: true } });
  const byTitle = new Map(services.map((s) => [norm(s.title), s.id]));
  const byAlias = new Map<string, string>();
  for (const s of services) for (const a of s.aliases) byAlias.set(norm(a), s.id);
  const cats = new Map((await db.category.findMany()).map((c) => [c.slug, c.id]));

  async function ensure(title: string, row?: Row): Promise<string | null> {
    const hit = byTitle.get(norm(title)) ?? (row?.o?.fresh ? undefined : byAlias.get(norm(title)));
    if (hit) return hit;
    if (!row) return null; // explicit mapping target must already exist
    const catSlug = row.o?.cat ?? SEC_CAT[row.sec](title);
    const categoryId = cats.get(catSlug);
    if (!categoryId) throw new Error(`Unknown category ${catSlug} for ${title}`);
    let slug = slugify(title);
    if (await db.service.findUnique({ where: { slug } })) slug = `${slug}-${catSlug}`;
    // New services are DRAFT with the standard placeholder: no invented description.
    const created = await db.service.create({ data: { canonicalId: "SVC-" + slug.toUpperCase(), slug, title, categoryId, summary: "Description pending editorial review.", isPackage: !!row.o?.pkg, status: "DRAFT" } });
    byTitle.set(norm(title), created.id); rep.createdNew.push(title);
    return created.id;
  }

  for (const row of PANDIT_FEES) {
    rep.rows++;
    const target = row.o?.as ?? row.title;
    let id = row.o?.as ? await ensure(target) : await ensure(target, row);
    if (!id && row.o?.as) { // mapping target missing -> create it under the mapped title
      id = await ensure(target, row);
      if (id) rep.missingTargets.push(target);
    } else if (id && !rep.createdNew.includes(target)) rep.matchedExisting++;
    if (!id) throw new Error(`Could not resolve ${row.title}`);
    const p = parseRange(row.range);
    const note = SECTION_NOTES[row.sec] ?? null;
    const variant = row.o?.variant ?? "";
    await db.priceEstimate.upsert({
      where: { serviceId_component_variant: { serviceId: id, component: "PANDIT_FEE", variant } },
      update: { ...p, note, source: "unverified-indicative", year: 2026 },
      create: { serviceId: id, component: "PANDIT_FEE", variant, ...p, note },
    });
  }

  for (const t of INCLUDED_IN_WEDDING) {
    const id = byTitle.get(norm(t)); if (!id) continue;
    await db.priceEstimate.upsert({ where: { serviceId_component_variant: { serviceId: id, component: "PANDIT_FEE", variant: "" } }, update: { note: INCLUDED_NOTE }, create: { serviceId: id, component: "PANDIT_FEE", variant: "", note: INCLUDED_NOTE } });
  }

  for (const g of SAMAGRI) {
    if (g.services.length === 0) { rep.samagriUnmapped.push(`${g.label} (${g.range})`); continue; }
    const p = parseRange(g.range);
    for (const t of g.services) {
      const id = byTitle.get(norm(t)) ?? byAlias.get(norm(t));
      if (!id) { rep.samagriUnmapped.push(`${g.label} → ${t} (service not found)`); continue; }
      await db.priceEstimate.upsert({ where: { serviceId_component_variant: { serviceId: id, component: "SAMAGRI", variant: "" } }, update: { ...p, note: `${SAMAGRI_NOTE} Basis: ${g.label}.` }, create: { serviceId: id, component: "SAMAGRI", variant: "", ...p, note: `${SAMAGRI_NOTE} Basis: ${g.label}.` } });
      rep.samagriApplied++;
    }
  }
  return rep;
}
