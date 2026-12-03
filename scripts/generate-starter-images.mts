// Generates the starter artwork through the real pipeline (OpenAI). Every image lands PENDING for admin review.
// Idempotent: skips any purpose that already has a non-rejected image. Usage: npx tsx scripts/generate-starter-images.mts [--only purpose,...]
import "dotenv/config";
process.env.IMAGE_DAILY_CAP = "100"; // explicit, one-off raise for this batch only
import { db } from "../src/lib/db";
import { generateImage } from "../src/lib/images";

const STYLE = "Elegant flat illustration in a refined heritage Indian style. Deep maroon (#651C32), saffron (#E99A24) and antique gold palette on a warm ivory background, soft warm light, balanced composition with generous empty space. No text, no letters, no people, no faces.";
const J: [string, string][] = [
  ["hero", "A wide ceremonial scene at a home entrance at sunrise: a brass puja thali with diyas, flowers and kumkum, marigold garlands hanging from a mango-leaf toran, a decorated kalash, soft golden light"],
  ["og-default", "A centered brass kalash with mango leaves and coconut, flanked by two lit diyas and marigold garlands, framed by a subtle arch, room for a title"],
  ["category:ganesh", "A brass plate of modak sweets with green durva grass and red hibiscus flowers, a lit diya beside it"],
  ["category:shiva", "A black stone Shiva linga on a copper base with bilva leaves, white sacred ash lines, rudraksha beads and a copper vessel pouring milk"],
  ["category:vishnu", "A white conch shell, a peacock feather, tulsi leaves and a lotus arranged with a lit brass lamp, symbolising devotion to Vishnu, Rama and Krishna"],
  ["category:devi", "A red silk chunri with gold border draped over a brass plate with kumkum, a red lotus, bangles and a lit diya"],
  ["category:navagraha", "Nine small brass bowls arranged in a three-by-three grid on a ritual cloth, each holding a different coloured grain, with a small diya"],
  ["category:samskara", "A small silver child's bowl and spoon with rice pudding, flower petals, a soft cloth and a tiny diya, symbolising a childhood blessing ceremony"],
  ["category:wedding", "An empty ornate Indian wedding mandap with marigold garlands, a sacred fire kund, a decorated kalash and red and gold drapes"],
  ["category:house", "A new home doorway with a mango-leaf toran, rangoli at the threshold, a kalash with coconut beside the door and a lit diya"],
  ["category:business", "A red cloth-bound business ledger with a round red kumkum tilak mark on the cover, gold coins, a lotus and a lit diya, symbolising a business blessing. No swastika or other geometric symbol"],
  ["category:homam", "A sacred fire kund with bright flames, a brass ladle, stacked samidha wood sticks and copper vessels with ghee"],
  ["category:funeral", "Quiet river steps at dawn with a copper vessel of water, kusha grass, black sesame seeds and white flowers, calm and respectful"],
  ["category:vrat", "A banana leaf with sooji halwa prasad in a bowl, tulsi leaves, a cloth-wrapped book with no readable writing and a lit diya"],
  ["category:festival", "Rows of lit clay diyas with a colourful rangoli and marigold petals at dusk, a warm Diwali glow"],
  ["category:south", "A traditional South Indian brass kuthuvilakku lamp, a banana leaf, jasmine strings and a white rice-flour kolam pattern on the floor"],
  ["category:temple", "An ornate South Indian temple gopuram tower at dawn, with marigold garlands and a flag, no people"],
  ["city:mumbai", "Gateway of India arch beside the sea at sunrise, stylised, with a few flowers in the foreground"],
  ["city:delhi", "The Red Fort style sandstone gateway with a soft sky and a row of lit diyas in the foreground"],
  ["city:bengaluru", "The Vidhana Soudha style grand granite building with tropical trees and marigolds in the foreground"],
  ["city:pune", "A historic Maratha wooden-and-stone fort gateway with a banyan tree and marigold garlands"],
  ["city:ahmedabad", "An ornate stepwell with carved stone pillars and geometric light, with a diya at the foreground"],
  ["city:hyderabad", "The Charminar style four-minaret monument with a soft pink sky and jasmine garlands in the foreground"],
  ["city:chennai", "A Dravidian temple gopuram with colourful sculpted tiers, a temple tank and a row of brass lamps"],
  ["city:kolkata", "A cantilever steel bridge over a wide river at golden hour with a banyan tree and marigolds"],
  ["city:jaipur", "A pink sandstone Hawa Mahal style palace facade with many small jharokha windows, filling most of the frame and centred, at sunrise, with marigold garlands along the base"],
  ["city:surat", "A riverside fort with stone ramparts beside a calm river at dusk, with diyas floating in the foreground"],
  ["service:griha-pravesh", "The inside of a new home's threshold with a brass kalash, mango leaves, a lit diya, a rangoli and a fresh marigold garland"],
  ["service:satyanarayan-puja", "A decorated puja altar with banana plants, a kalash, tulsi, panchamrit in a brass bowl and a lit diya, for a Satyanarayan katha"],
  ["service:ganesh-puja", "A small decorated wooden puja platform with an offering of red hibiscus flowers, green durva grass, modak sweets in a brass plate and a lit diya. Offerings only: absolutely no idol, no statue and no deity figure"],
  ["service:vehicle-puja", "A new car's front with a coconut, lemon and marigold garland on the bonnet, a lit diya and a round red kumkum dot on the bonnet, a vehicle blessing. No swastika or other geometric symbol"],
];

const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1].split(",") : null;
const todo: [string, string][] = [];
for (const [purpose, subject] of J) {
  if (only && !only.includes(purpose)) continue;
  if (await db.mediaAsset.count({ where: { purpose, approval: { not: "REJECTED" } } })) { console.log("skip", purpose); continue; }
  todo.push([purpose, `${subject}. ${STYLE}`]);
}
console.log(`generating ${todo.length} images`);
let ok = 0; const failed: string[] = [];
async function worker() {
  for (let j = todo.shift(); j; j = todo.shift()) {
    const [purpose, prompt] = j;
    try { await generateImage({ provider: "openai", prompt, purpose, actorId: "cli" }); ok++; console.log("done", purpose); }
    catch (e) { failed.push(purpose); console.log("FAILED", purpose, e instanceof Error ? e.message : e); }
  }
}
await Promise.all([worker(), worker(), worker()]); // 3 at a time
console.log(`finished: ${ok} ok, ${failed.length} failed ${failed.join(",")}`);
await db.$disconnect();
