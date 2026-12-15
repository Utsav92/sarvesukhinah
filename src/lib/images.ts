import crypto from "node:crypto";
import sharp from "sharp";
import { db } from "@/lib/db";
import { putObject } from "@/lib/storage";

export type ImageProviderName = "openai" | "gemini";
export type Generated = { bytes: Buffer; mime: string; model: string };

// NOT live-tested: the dev OpenAI key has no credit and there is no Gemini key. Response parsing is unit-tested against mocked payloads.
export const imageProvidersAvailable = (): ImageProviderName[] => [
  ...(process.env.OPENAI_API_KEY ? (["openai"] as const) : []),
  ...(process.env.GEMINI_API_KEY && process.env.GEMINI_IMAGE_MODEL ? (["gemini"] as const) : []),
];

export async function generateWithOpenAI(prompt: string): Promise<Generated> {
  const model = process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1.5";
  const r = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model, prompt, size: "1536x1024", n: 1, quality: process.env.OPENAI_IMAGE_QUALITY ?? "medium" }), signal: AbortSignal.timeout(180_000),
  });
  if (!r.ok) throw new Error(`OpenAI image error ${r.status}`);
  const j = (await r.json()) as { data?: { b64_json?: string }[] };
  const b64 = j.data?.[0]?.b64_json;
  if (!b64) throw new Error("OpenAI returned no image");
  return { bytes: Buffer.from(b64, "base64"), mime: "image/png", model };
}

export async function generateWithGemini(prompt: string): Promise<Generated> {
  const model = process.env.GEMINI_IMAGE_MODEL!;
  const call = (generationConfig?: object) => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST", headers: { "x-goog-api-key": process.env.GEMINI_API_KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], ...(generationConfig ? { generationConfig } : {}) }), signal: AbortSignal.timeout(180_000),
  });
  let r = await call({ responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "3:2" } });
  if (r.status === 400) r = await call(); // older models may not accept imageConfig: retry plain
  if (!r.ok) throw new Error(`Gemini image error ${r.status}`);
  const j = (await r.json()) as { candidates?: { content?: { parts?: { inlineData?: { mimeType: string; data: string } }[] } }[] };
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part?.inlineData) throw new Error("Gemini returned no image");
  return { bytes: Buffer.from(part.inlineData.data, "base64"), mime: part.inlineData.mimeType, model };
}

const sniff = (b: Buffer) => (b[0] === 0x89 && b.subarray(1, 4).toString() === "PNG" ? "image/png" : b[0] === 0xff && b[1] === 0xd8 ? "image/jpeg" : b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" ? "image/webp" : null);
export const VARIANT_WIDTHS = [800, 1600] as const;
/** Responsive WebP variants stored next to the original (key + ".800.webp"). Best-effort: the original is always kept. */
export async function storeVariants(key: string, original: Buffer) {
  for (const w of VARIANT_WIDTHS) {
    try {
      const out = await sharp(original).resize({ width: w, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      await putObject(`${key}.${w}.webp`, out, "image/webp");
    } catch (e) { console.warn("image variant failed", w, e instanceof Error ? e.message : e); }
  }
}
export const dailyCap = () => Number(process.env.IMAGE_DAILY_CAP ?? 20);

export async function generateImage(opts: { provider: ImageProviderName; prompt: string; purpose: string; actorId: string }, gen?: (p: string) => Promise<Generated>) {
  const prompt = opts.prompt.trim();
  if (prompt.length < 10 || prompt.length > 1000) throw new Error("Prompt must be 10–1000 characters.");
  if (!imageProvidersAvailable().includes(opts.provider) && !gen) throw new Error("This image provider is not configured.");
  const since = new Date(Date.now() - 24 * 3_600_000);
  if ((await db.mediaAsset.count({ where: { createdAt: { gte: since } } })) >= dailyCap()) throw new Error("Daily image generation limit reached.");

  const g = await (gen ?? (opts.provider === "openai" ? generateWithOpenAI : generateWithGemini))(prompt);
  const mime = sniff(g.bytes);
  if (!mime) throw new Error("Provider returned an unrecognised image format.");
  const key = `media/${crypto.randomUUID()}.${mime.split("/")[1]}`;
  await putObject(key, g.bytes, mime);
  await storeVariants(key, g.bytes);
  const cost = process.env[`IMAGE_COST_USD_${opts.provider.toUpperCase()}`];
  return db.mediaAsset.create({ data: {
    url: key, mime, provider: opts.provider, model: g.model, prompt, purpose: opts.purpose.slice(0, 80), costUsd: cost ? cost : null,
    rights: `AI-generated (${opts.provider}/${g.model}); usage governed by the provider's terms. Illustrative artwork only. Never present as a real person.`,
    approval: "PENDING",
  } });
}
