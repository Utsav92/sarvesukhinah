import { db } from "@/lib/db";

/** Latest APPROVED image id per purpose slot (e.g. "hero", "category:ganesh", "city:mumbai", "service:griha-pravesh"). */
export async function approvedImages(purposes: string[]): Promise<Map<string, string>> {
  const rows = await db.mediaAsset.findMany({ where: { approval: "APPROVED", purpose: { in: purposes } }, orderBy: { createdAt: "desc" }, select: { id: true, purpose: true } });
  const m = new Map<string, string>();
  for (const r of rows) if (r.purpose && !m.has(r.purpose)) m.set(r.purpose, r.id);
  return m;
}
