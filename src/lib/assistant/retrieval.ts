import { db } from "@/lib/db";

export type Excerpt = { kind: "service" | "article"; id: string; title: string; slug?: string; text: string; score: number };

const tokens = (q: string) => Array.from(new Set((q.toLowerCase().match(/[\p{L}\p{N}]{2,}/gu) ?? []).filter((t) => !STOP.has(t))));
const STOP = new Set(["the", "and", "for", "what", "how", "does", "is", "are", "of", "to", "in", "a", "an", "do", "i", "my", "me", "can", "about", "puja", "pooja"]);
const count = (hay: string, t: string) => (hay.toLowerCase().includes(t) ? 1 : 0);

/**
 * Keyword retrieval over APPROVED content only: PUBLISHED services and PUBLISHED knowledge articles.
 * (Embeddings/FTS can replace this later; the contract stays the same.)
 */
export async function retrieve(query: string, k = 4): Promise<Excerpt[]> {
  const ts = tokens(query);
  if (ts.length === 0) return [];
  const [services, articles] = await Promise.all([
    db.service.findMany({ where: { status: "PUBLISHED" }, select: { id: true, slug: true, title: true, aliases: true, summary: true, significance: true, samagri: true } }),
    db.knowledgeArticle.findMany({ where: { status: "PUBLISHED" }, select: { id: true, title: true, body: true } }),
  ]);
  const out: Excerpt[] = [];
  for (const s of services) {
    let score = 0;
    for (const t of ts) score += 5 * count(s.title, t) + 4 * count(s.aliases.join(" "), t) + 2 * count(s.summary, t) + count(s.significance ?? "", t) + count(s.samagri.join(" "), t);
    if (score > 0) out.push({ kind: "service", id: s.id, slug: s.slug, title: s.title, score, text: [s.summary, s.significance, s.samagri.length ? `Typical samagri: ${s.samagri.join(", ")}.` : ""].filter(Boolean).join(" ") });
  }
  for (const a of articles) {
    let score = 0;
    for (const t of ts) score += 5 * count(a.title, t) + count(a.body, t) * 2;
    if (score > 0) out.push({ kind: "article", id: a.id, title: a.title, score, text: a.body.slice(0, 1200) });
  }
  return out.sort((x, y) => y.score - x.score).slice(0, k);
}
