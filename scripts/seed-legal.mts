// Seeds legal page TEMPLATES as DRAFT. Never overwrites a page that already exists (so admin edits are safe).
import "dotenv/config";
import { db } from "../src/lib/db";
import { TEMPLATES } from "../src/lib/legal";
let n = 0;
for (const t of TEMPLATES) {
  if (await db.legalPage.findUnique({ where: { slug: t.slug } })) continue;
  await db.legalPage.create({ data: { slug: t.slug, title: t.title, body: t.body, status: "DRAFT" } }); n++;
}
console.log(`seeded ${n} new legal templates (${TEMPLATES.length} total)`);
await db.$disconnect();
