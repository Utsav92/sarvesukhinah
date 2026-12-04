// Learns which ceremonies are alike. A pretrained deep-learning language model (all-MiniLM-L6-v2) turns each published
// ceremony's name, other names, category and summary into a vector; the nearest vectors are written to
// src/data/ceremony-neighbours.json. Run again after ceremonies change. The model is only needed here, not on the website:
//   npm install --prefix /some/folder @huggingface/transformers@3
//   TRANSFORMERS_DIR=/some/folder npx tsx --env-file=.env scripts/build-recommender.mts
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { db } from "../src/lib/db";

const dir = process.env.TRANSFORMERS_DIR;
if (!dir) throw new Error("Set TRANSFORMERS_DIR (see the top of this file)");
const { pipeline } = createRequire(path.join(dir, "package.json"))("@huggingface/transformers");
const embed = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { dtype: "fp32" });

const services = await db.service.findMany({ where: { status: "PUBLISHED" }, include: { category: true }, orderBy: { slug: "asc" } });
const vectors: number[][] = [];
for (const s of services) {
  const text = `${s.title}. ${s.aliases.join(", ")}. ${s.category.title}. ${s.summary}`;
  vectors.push(Array.from((await embed(text, { pooling: "mean", normalize: true })).data as Float32Array));
}
const dot = (a: number[], b: number[]) => a.reduce((n, x, i) => n + x * b[i], 0);
const out: Record<string, [string, number][]> = {};
services.forEach((s, i) => {
  out[s.slug] = services.map((t, j) => [t.slug, Math.round(dot(vectors[i], vectors[j]) * 1000) / 1000] as [string, number])
    .filter(([slug]) => slug !== s.slug).sort((a, b) => b[1] - a[1]).slice(0, 15);
});
mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/ceremony-neighbours.json", JSON.stringify(out));
console.log(`neighbours for ${services.length} ceremonies`);
for (const s of ["griha-pravesh", "hanuman-puja", "satyanarayan-puja", "saraswati-puja"]) console.log(s, "->", out[s]?.slice(0, 5).map((x) => x.join(" ")).join(", "));
await embed.dispose();
await db.$disconnect();
