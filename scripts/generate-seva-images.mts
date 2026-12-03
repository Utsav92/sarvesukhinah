// Photorealistic images for the Charity & Seva section (hero + one per cause). Lands PENDING; skips slots already done.
// Usage: npx tsx scripts/generate-seva-images.mts [--provider=openai|gemini]
import "dotenv/config";
process.env.IMAGE_DAILY_CAP = "1000";
process.env.OPENAI_IMAGE_MODEL = "gpt-image-1.5";
process.env.OPENAI_IMAGE_QUALITY = "high";
const PROVIDER = (process.argv.find((a) => a.startsWith("--provider="))?.split("=")[1] ?? "openai") as "openai" | "gemini";
import { db } from "../src/lib/db";
import { generateImage } from "../src/lib/images";

const LOOK = "Ultra-realistic documentary photograph, 85mm lens, shallow depth of field, warm natural light, authentic, dignified and respectful, fine detail. No text, no letters, no writing, no watermark, no logos. No identifiable faces: show people from behind, from the side, or only their hands.";
const SLOTS: Record<string, string> = {
  "seva:hero": "Devotees' hands offering a lit brass lamp, marigold flowers and a coconut at the stone steps of an ancient Hindu temple at golden dawn, temple gopuram softly blurred behind",
  "seva:temple-development": "Skilled stonemasons and workers on bamboo scaffolding restoring the carved stone tower of a Hindu temple under construction, detailed sculpted figures, warm afternoon light, seen from a distance and behind",
  "seva:education": "Village schoolchildren seated cross-legged on a floor, seen from behind, writing in notebooks, with a teacher's hand pointing at a Sanskrit verse in an open book, soft window light",
  "seva:deity-sculpture": "A master sculptor's hands carving a black-stone murti of Goddess Durga in a traditional workshop, chisels, stone dust, a finished Ganesha murti in the background, warm lamp light",
  "seva:sacred-art": "An artisan's hands painting gold leaf and rich colours on a traditional Tanjore-style temple painting of a deity, brushes, pigments in small bowls, fine detail",
  "seva:pandit-training": "Young pandits in white dhoti and saffron angavastram seated on the floor, seen from behind and the side, learning mantras from an elder guru with palm-leaf manuscripts and a lit lamp, a gurukul courtyard",
};
const done = new Set((await db.mediaAsset.findMany({ where: { purpose: { startsWith: "seva:" }, approval: { not: "REJECTED" } }, select: { purpose: true } })).map((a) => a.purpose));
const queue = Object.entries(SLOTS).filter(([p]) => !done.has(p));
console.log(`${queue.length} seva images to generate with ${PROVIDER}`);
let ok = 0;
await Promise.all([0, 1].map(async () => {
  for (let j = queue.shift(); j; j = queue.shift()) {
    for (let a = 1; a <= 2; a++) {
      try { await generateImage({ provider: PROVIDER, prompt: `${j[1]}. ${LOOK}`, purpose: j[0], actorId: "cli" }); ok++; console.log("done", j[0]); break; }
      catch (e) { if (a === 2) console.log("FAILED", j[0], e instanceof Error ? e.message : e); else await new Promise((r) => setTimeout(r, 4000)); }
    }
  }
}));
console.log(`finished: ${ok} ok`);
await db.$disconnect();
