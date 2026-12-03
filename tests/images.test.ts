import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs/promises";
import path from "node:path";
import { db } from "../src/lib/db";
import { generateWithOpenAI, generateWithGemini, generateImage, imageProvidersAvailable } from "../src/lib/images";

const PNG = Buffer.concat([Buffer.from([0x89]), Buffer.from("PNG\r\n\x1a\n"), Buffer.alloc(16)]);
const created: string[] = [];
// The dev DB holds real generated artwork that counts toward the 24h cap, so tests set their own cap.
beforeAll(() => { process.env.IMAGE_DAILY_CAP = "1000"; });
afterAll(async () => {
  for (const a of await db.mediaAsset.findMany({ where: { id: { in: created } } })) for (const f of await fs.readdir(path.dirname(`private-uploads/${a.url}`))) if (f.startsWith(path.basename(a.url))) await fs.rm(path.join(path.dirname(`private-uploads/${a.url}`), f), { force: true }); // original + variants
  await db.mediaAsset.deleteMany({ where: { id: { in: created } } }); await db.$disconnect(); vi.unstubAllGlobals(); });
const stubFetch = (body: unknown, ok = true, status = 200) => vi.stubGlobal("fetch", vi.fn(async () => ({ ok, status, json: async () => body })));

describe("provider adapters (mocked responses)", () => {
  it("openai: decodes b64_json and sends the configured model", async () => {
    stubFetch({ data: [{ b64_json: PNG.toString("base64") }] });
    const g = await generateWithOpenAI("a serene marigold-garlanded diya at dusk");
    expect(g.bytes.equals(PNG)).toBe(true); expect(g.mime).toBe("image/png");
    const sent = JSON.parse((vi.mocked(fetch).mock.calls[0][1] as RequestInit).body as string);
    expect(sent.prompt).toMatch(/diya/); expect(sent.n).toBe(1);
  });
  it("openai/gemini: surface errors and empty results", async () => {
    stubFetch({}, false, 429); await expect(generateWithOpenAI("x".repeat(20))).rejects.toThrow(/429/);
    stubFetch({ data: [] }); await expect(generateWithOpenAI("x".repeat(20))).rejects.toThrow(/no image/);
    process.env.GEMINI_API_KEY = "k"; process.env.GEMINI_IMAGE_MODEL = "m";
    stubFetch({ candidates: [{ content: { parts: [{ text: "no image" }] } }] }); await expect(generateWithGemini("x".repeat(20))).rejects.toThrow(/no image/);
    stubFetch({ candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: PNG.toString("base64") } }] } }] });
    expect((await generateWithGemini("x".repeat(20))).mime).toBe("image/png");
  });
  it("gemini: asks for 3:2 and retries plainly if the option is rejected", async () => {
    process.env.GEMINI_API_KEY = "k"; process.env.GEMINI_IMAGE_MODEL = "m";
    const ok = { candidates: [{ content: { parts: [{ inlineData: { mimeType: "image/png", data: PNG.toString("base64") } }] } }] };
    let n = 0;
    vi.stubGlobal("fetch", vi.fn(async () => (n++ === 0 ? { ok: false, status: 400, json: async () => ({}) } : { ok: true, status: 200, json: async () => ok })));
    expect((await generateWithGemini("x".repeat(20))).mime).toBe("image/png");
    const calls = vi.mocked(fetch).mock.calls.map((c) => JSON.parse((c[1] as RequestInit).body as string));
    expect(calls[0].generationConfig.imageConfig.aspectRatio).toBe("3:2"); expect(calls[1].generationConfig).toBeUndefined();
  });
  it("gemini is offered only when both key and model are set", () => {
    process.env.GEMINI_API_KEY = "k"; delete process.env.GEMINI_IMAGE_MODEL;
    expect(imageProvidersAvailable()).not.toContain("gemini");
    process.env.GEMINI_IMAGE_MODEL = "m"; expect(imageProvidersAvailable()).toContain("gemini");
  });
});

describe("pipeline rules", () => {
  const admin = "admin-x";
  it("stores generated images as PENDING with provenance and rights; never auto-approved", async () => {
    const a = await generateImage({ provider: "openai", prompt: "Illustration of a brass kalash with mango leaves", purpose: "Griha Pravesh card", actorId: admin }, async () => ({ bytes: PNG, mime: "image/png", model: "test-model" }));
    created.push(a.id);
    expect(a.approval).toBe("PENDING"); expect(a.provider).toBe("openai"); expect(a.model).toBe("test-model");
    expect(a.prompt).toMatch(/kalash/); expect(a.rights).toMatch(/Never present as a real person/);
    expect(a.url).toMatch(/^media\/.+\.png$/);
  });
  it("creates responsive WebP variants for a real image, much smaller than the original", async () => {
    const sharp = (await import("sharp")).default;
    const big = await sharp({ create: { width: 2000, height: 1300, channels: 3, background: { r: 101, g: 28, b: 50 } } }).png().toBuffer();
    const a = await generateImage({ provider: "openai", prompt: "A solid colour test image for variants", purpose: "variants", actorId: "admin-x" }, async () => ({ bytes: big, mime: "image/png", model: "m" }));
    created.push(a.id);
    const base = `private-uploads/${a.url}`;
    const [v800, v1600] = await Promise.all([sharp(`${base}.800.webp`).metadata(), sharp(`${base}.1600.webp`).metadata()]);
    expect(v800.width).toBe(800); expect(v800.format).toBe("webp"); expect(v1600.width).toBe(1600);
    expect((await fs.stat(`${base}.800.webp`)).size).toBeLessThan(big.length);
  });
  it("rejects bad prompts and non-image bytes from a provider", async () => {
    await expect(generateImage({ provider: "openai", prompt: "short", purpose: "x", actorId: admin }, async () => ({ bytes: PNG, mime: "image/png", model: "m" }))).rejects.toThrow(/10–1000/);
    await expect(generateImage({ provider: "openai", prompt: "A long enough prompt here", purpose: "x", actorId: admin }, async () => ({ bytes: Buffer.from("<html>"), mime: "image/png", model: "m" }))).rejects.toThrow(/unrecognised/);
  });
  it("enforces the daily cap", async () => {
    process.env.IMAGE_DAILY_CAP = "0";
    await expect(generateImage({ provider: "openai", prompt: "A long enough prompt here", purpose: "x", actorId: admin }, async () => ({ bytes: PNG, mime: "image/png", model: "m" }))).rejects.toThrow(/limit/);
    process.env.IMAGE_DAILY_CAP = "1000";
  });
  it("refuses an unconfigured provider", async () => {
    const k = process.env.OPENAI_API_KEY; delete process.env.OPENAI_API_KEY;
    await expect(generateImage({ provider: "openai", prompt: "A long enough prompt here", purpose: "x", actorId: admin })).rejects.toThrow(/not configured/);
    if (k) process.env.OPENAI_API_KEY = k;
  });
});
