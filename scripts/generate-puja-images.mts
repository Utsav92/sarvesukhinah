// One image per priced ceremony, through the real pipeline (OpenAI). All land PENDING for review.
// Visual descriptions are written per ceremony by a small model, then screened; anything mentioning people/idols/text
// falls back to a safe category scene. Idempotent: skips ceremonies that already have a non-rejected image.
import "dotenv/config";
process.env.IMAGE_DAILY_CAP = "500"; // explicit, one-off raise for this batch
import { db } from "../src/lib/db";
import { generateImage } from "../src/lib/images";

const STYLE = "Elegant flat illustration in a refined heritage Indian style. Deep maroon (#651C32), saffron (#E99A24) and antique gold palette on a warm ivory background, soft warm light, balanced centered composition with generous empty space. No text, no letters, no people, no faces, no hands, no idols or statues.";
const BAD = /\b(person|people|priest|pandit|man|men|woman|women|child|children|baby|boy|girl|bride|groom|couple|family|face|faces|hand|hands|idol|idols|statue|murti|deity|deities|god|goddess|portrait|figure|silhouette|devotee|text|letters|writing|words|sign)\b/i;
const FALLBACK: Record<string, string> = {
  ganesh: "modak sweets on a brass plate with durva grass and red hibiscus", shiva: "bilva leaves, rudraksha beads, white sacred ash and a copper vessel", vishnu: "a conch shell, tulsi leaves, a lotus and a brass lamp",
  devi: "a red silk chunri, kumkum, a red lotus and a brass lamp", navagraha: "nine small brass bowls of different coloured grains in a grid", samskara: "a silver bowl, flower petals, a soft cloth and a small lamp",
  wedding: "marigold garlands, a decorated kalash, coconut and a small sacred fire", house: "a kalash with mango leaves and coconut, rangoli and a lit diya at a doorway", business: "a red ledger, gold coins, a lotus and a lit diya",
  homam: "a sacred fire kund with flames, a brass ladle and stacked wood", funeral: "a copper vessel of water, kusha grass, black sesame seeds and white flowers", vrat: "a banana leaf with prasad, tulsi leaves and a lit diya",
  festival: "rows of lit clay diyas, rangoli and marigold petals", south: "a brass kuthuvilakku lamp, a banana leaf, jasmine strings and a kolam pattern", temple: "an ornate temple tower with marigold garlands",
};

const services = await db.service.findMany({
  where: { indicative: { some: { minPaise: { not: null } } } },
  select: { slug: true, title: true, category: { select: { slug: true } } }, orderBy: { slug: "asc" },
});
const todo: typeof services = [];
for (const s of services) if (!(await db.mediaAsset.count({ where: { purpose: `service:${s.slug}`, approval: { not: "REJECTED" } } }))) todo.push(s);
console.log(`${services.length} priced ceremonies, ${todo.length} need an image`);

async function describe(batch: typeof todo): Promise<Record<string, string>> {
  const list = batch.map((s) => `${s.slug} | ${s.title} | category: ${s.category.slug}`).join("\n");
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4.1-mini", response_format: { type: "json_object" }, messages: [
      { role: "system", content: "You write short visual descriptions for flat illustrations of Hindu puja ceremonies. For each ceremony, describe ONLY an arrangement of inanimate ritual objects typical of that ceremony (vessels, lamps, flowers, leaves, grains, cloths, fire altars, sacred threads, architecture). Make each description visually distinct and specific to the ceremony. STRICT: never mention people, priests, children, babies, bodies, faces, hands, deities, idols, statues, or any text/writing. Max 35 words each. Respond as JSON: {\"<slug>\": \"<description>\", ...} using exactly the given slugs." },
      { role: "user", content: list },
    ] }), signal: AbortSignal.timeout(120_000),
  });
  if (!r.ok) throw new Error(`describe failed ${r.status}`);
  return JSON.parse(((await r.json()) as { choices: { message: { content: string } }[] }).choices[0].message.content);
}

const prompts = new Map<string, string>(); let fallbacks = 0;
for (let i = 0; i < todo.length; i += 30) {
  const batch = todo.slice(i, i + 30);
  const d = await describe(batch).catch((e) => { console.log("describe batch failed:", e.message); return {} as Record<string, string>; });
  for (const s of batch) {
    let text = d[s.slug];
    if (!text || BAD.test(text)) { text = FALLBACK[s.category.slug] ?? "a brass lamp, flowers and ritual vessels"; fallbacks++; }
    prompts.set(s.slug, `Illustration for the Hindu ceremony "${s.title}": ${text}. ${STYLE}`);
  }
}
console.log(`prompts ready (${fallbacks} used the safe category fallback)`);

let ok = 0; const failed: string[] = []; const queue = [...todo];
async function worker() {
  for (let s = queue.shift(); s; s = queue.shift()) {
    let done = false;
    for (let attempt = 1; attempt <= 2 && !done; attempt++) {
      try { await generateImage({ provider: "openai", prompt: prompts.get(s.slug)!, purpose: `service:${s.slug}`, actorId: "cli" }); ok++; done = true; if (ok % 10 === 0) console.log(`progress ${ok}/${todo.length}`); }
      catch (e) { if (attempt === 2) { failed.push(s.slug); console.log("FAILED", s.slug, e instanceof Error ? e.message : e); } else await new Promise((r) => setTimeout(r, 3000)); }
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]); // 4 at a time
console.log(`finished: ${ok} ok, ${failed.length} failed ${failed.join(",")}`);
await db.$disconnect();
