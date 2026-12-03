// Photorealistic images of deities (murtis), priests and pujas. Lands PENDING; the previous approved image stays live
// until the new one is approved (the newest approved image per slot wins). Idempotent per slot via the "real:" tag.
import "dotenv/config";
process.env.IMAGE_DAILY_CAP = "1000";          // explicit, one-off raise for this batch
process.env.OPENAI_IMAGE_MODEL = "gpt-image-1.5";
process.env.OPENAI_IMAGE_QUALITY = "high";
const PROVIDER = (process.argv.find((a) => a.startsWith("--provider="))?.split("=")[1] ?? "openai") as "openai" | "gemini"; // npx tsx scripts/generate-realistic-images.mts --provider=gemini
import { db } from "../src/lib/db";
import { generateImage } from "../src/lib/images";

const LOOK = "Ultra-realistic professional photograph, 85mm lens, shallow depth of field, rich warm natural and lamp lighting, authentic, devotional and respectful, fine detail. No text, no letters, no writing, no watermark, no logos.";
const CAT: Record<string, string> = {
  hero: "Wide cinematic photograph of a Hindu family puja at home in soft golden morning light: a priest in white dhoti and saffron angavastram performs aarti with a brass lamp before a beautifully decorated altar with Lakshmi and Ganesha murtis, marigold garlands, flower petals, diyas, family members seated behind with folded hands",
  "category:ganesh": "A richly decorated consecrated Lord Ganesha murti seated on a lotus pedestal at a home shrine, four arms with modak, goad, noose and blessing hand, red hibiscus and marigold garlands, silk and gold ornaments, brass diyas, incense smoke",
  "category:shiva": "A consecrated Shiva murti with trident, crescent moon on the matted hair and the Ganga flowing, beside a black Shiva linga being bathed with milk, bilva leaves, rudraksha garlands, copper vessels, temple lamps",
  "category:vishnu": "A consecrated Lord Krishna murti with flute and peacock feather, blue-hued, adorned with a vaijayanti garland and yellow silk, tulsi plant, conch and brass lamps at a decorated altar",
  "category:devi": "A consecrated Goddess Durga murti seated on a lion with eight arms holding trident, conch, bow and shield, red silk saree, gold jewellery and crown, marigold garlands, glowing diyas",
  "category:navagraha": "A traditional Navagraha shrine with the nine planetary deities in a row, oil lamps, grains in small bowls in the nine colours, and a priest offering flowers, seen from the side",
  "category:samskara": "A Hindu childhood samskara ceremony: a priest's hands and the parents' hands arranging rice, a brass plate, flowers and a sacred thread; no child's face shown, only hands, warm home lighting",
  "category:wedding": "A Hindu wedding mandap with the sacred fire, a priest chanting in white dhoti, the couple's hands joined with a marigold garland, red and gold drapes, flowers; shown from behind and in close-up of hands",
  "category:house": "A Griha Pravesh ceremony at the doorway of a new home: a decorated kalash with coconut and mango leaves, rangoli at the threshold, a priest performing puja with a lit lamp, marigold toran above the door",
  "category:business": "A shop-opening Lakshmi Ganesh puja: a priest performing aarti before murtis of Lakshmi and Ganesha on a new shop counter, red ledger, gold coins, marigold garlands, lit lamps",
  "category:homam": "A priest performing a Vedic homam at a brick yajna kund with tall flames, pouring ghee with a brass ladle, samidha wood, copper vessels, flower offerings, smoke rising",
  "category:funeral": "A pitru tarpan at a riverside ghat at dawn: a priest guiding the offering of water and black sesame with kusha grass, copper vessel, steps leading to the river, calm and respectful; no body, no pyre",
  "category:vrat": "A Satyanarayan puja at home: a decorated altar with a Lord Vishnu murti, banana plant pillars, a plate of sooji halwa prasad, tulsi leaves, brass lamps, a priest seated beside the altar",
  "category:festival": "A Diwali Lakshmi puja: a consecrated Goddess Lakshmi murti seated on a lotus holding lotus flowers with gold coins falling, rows of lit diyas, rangoli, sweets, marigold garlands at night",
  "category:south": "A South Indian temple abhishekam: priests in traditional white veshti performing ritual bathing of a murti with milk, tall brass kuthuvilakku lamps, jasmine garlands, temple pillars",
  "category:temple": "The ornate interior sanctum of a Hindu temple with a decorated deity murti, a priest performing aarti with a lamp, hanging lamps, garlands, devotees in the background with folded hands",
};

const SYSTEM = `You write one-paragraph PHOTOGRAPH scene descriptions (max 60 words) for an ultra-realistic image of a given Hindu ceremony, so a customer understands what the puja is about.
Rules:
- If the ceremony is dedicated to a specific deity, show a consecrated murti (idol) of that deity at a decorated altar with its accurate traditional iconography; name the deity and key attributes (e.g. Ganesha: elephant head, four arms with modak, goad, noose; Shiva: linga or murti with trident, crescent moon, Ganga; Vishnu: blue, conch, discus, mace, lotus; Krishna: flute, peacock feather; Rama: bow; Hanuman: mace, orange-red; Durga: lion, eight arms; Lakshmi: seated on lotus with gold coins; Saraswati: veena, white saree, swan; Kali: dark-blue, garland, shown devotional not fearsome; Navagraha: nine planetary deities; Ayyappa; Narasimha; Baglamukhi in yellow).
- Otherwise show the ritual itself: a priest in white dhoti and saffron angavastram (seen from the side or behind), the sacred fire, kalash, offerings.
- Children: show only hands, never a child's face. Funeral/shraddha/pind daan rites: show only the priest, offerings and a riverside or home setting; never a body, pyre or cremation. Fierce deities: calm, devotional, no gore, no skulls.
- Every scene must be visibly DIFFERENT from the others in the batch: vary the setting (home altar, courtyard, riverbank, temple hall, garden, rooftop, terrace, forest, mountain), time of day, camera angle (close-up, side, overhead, wide), colour palette and the specific ritual objects, and include details unique to THIS ceremony (its own offerings, yantra, grains, vessels, flowers).
- No visible text or writing anywhere.
Respond as JSON {"<slug>": "<scene>", ...} with exactly the given slugs.`;

async function scenes(batch: { slug: string; title: string; cat: string }[]) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4.1", response_format: { type: "json_object" }, messages: [{ role: "system", content: SYSTEM }, { role: "user", content: batch.map((b) => `${b.slug} | ${b.title} | category: ${b.cat}`).join("\n") }] }), signal: AbortSignal.timeout(180_000) });
  if (!r.ok) throw new Error(`scene writer ${r.status}`);
  return JSON.parse(((await r.json()) as { choices: { message: { content: string } }[] }).choices[0].message.content) as Record<string, string>;
}

const VARY = ["Close-up macro composition.", "Wide establishing shot from a low angle.", "Overhead three-quarter view.", "Side-profile composition at golden hour.", "Candle- and lamp-lit evening scene.", "Bright daylight, airy courtyard setting.", "Misty dawn atmosphere.", "Dramatic chiaroscuro temple lighting."];
const jobs: { purpose: string; prompt: string }[] = [];
for (const [purpose, scene] of Object.entries(CAT)) jobs.push({ purpose, prompt: `${scene}. ${LOOK}` });
const svcs = await db.service.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, title: true, category: { select: { slug: true } } }, orderBy: { slug: "asc" } });
const need = [];
for (const s of svcs) need.push({ slug: s.slug, title: s.title, cat: s.category.slug });
for (let i = 0; i < need.length; i += 25) {
  const b = need.slice(i, i + 25); const d = await scenes(b).catch((e) => { console.log("scene batch failed", e.message); return {} as Record<string, string>; });
  for (const s of b) jobs.push({ purpose: `service:${s.slug}`, prompt: `${VARY[jobs.length % VARY.length]} Photograph for the Hindu ceremony "${s.title}": ${d[s.slug] ?? `a priest performing ${s.title} at a decorated altar with lit lamps and flowers`}. ${LOOK}` });
}
// skip slots that already have a realistic image generated by this script
const done = new Set((await db.mediaAsset.findMany({ where: { prompt: { startsWith: "R:" }, approval: { not: "REJECTED" } }, select: { purpose: true } })).map((a) => a.purpose)); // any provider
const queue = jobs.filter((j) => !done.has(j.purpose));
console.log(`${jobs.length} slots, ${queue.length} to generate with ${PROVIDER}`);
let ok = 0; const failed: string[] = [];
async function worker() {
  for (let j = queue.shift(); j; j = queue.shift()) {
    for (let a = 1; a <= 2; a++) {
      try { await generateImage({ provider: PROVIDER, prompt: `R: ${j.prompt}`, purpose: j.purpose, actorId: "cli" }); ok++; if (ok % 10 === 0) console.log(`progress ${ok}/${jobs.length - done.size}`); break; }
      catch (e) { if (a === 2) { failed.push(j.purpose); console.log("FAILED", j.purpose, e instanceof Error ? e.message : e); } else await new Promise((r) => setTimeout(r, 4000)); }
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()]);
console.log(`finished: ${ok} ok, ${failed.length} failed ${failed.join(",")}`);
await db.$disconnect();
