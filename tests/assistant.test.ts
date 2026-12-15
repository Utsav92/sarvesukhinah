import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { db } from "../src/lib/db";
import { retrieve } from "../src/lib/assistant/retrieval";
import { TOOLS, runTool, toolDefs } from "../src/lib/assistant/tools";
import { runAssistant, systemPrompt } from "../src/lib/assistant/agent";
import type { LlmClient, LlmMessage, LlmResponse } from "../src/lib/assistant/llm";

const tag = `as-${Date.now()}`;
const users: string[] = [];
let A: { id: string };
const mkUser = async (n: string) => { const u = await db.user.create({ data: { email: `${tag}-${n}@example.test`, role: "CUSTOMER" } }); users.push(u.id); return u; };
const ctxA = () => ({ userId: A.id, role: "CUSTOMER" });

beforeAll(async () => {
  A = await mkUser("a");
  const cat = await db.category.findFirstOrThrow({ where: { slug: "ganesh" } });
  await db.service.create({ data: { canonicalId: `SVC-${tag}`, slug: `${tag}-draft`, title: `Zzdraftcanary ${tag}`, categoryId: cat.id, summary: "Description pending editorial review.", status: "DRAFT" } });
  await db.knowledgeArticle.createMany({ data: [
    { title: `${tag} refund FAQ published`, body: "Zebrafish policy: refunds follow the cancellation window.", status: "PUBLISHED" },
    { title: `${tag} secret draft`, body: "Zebrafish unpublished internal note.", status: "DRAFT" },
  ] });
});
afterAll(async () => {
  await db.knowledgeArticle.deleteMany({ where: { title: { startsWith: tag } } });
  await db.service.deleteMany({ where: { slug: `${tag}-draft` } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

describe("retrieval uses only approved content", () => {
  it("finds the published Griha Pravesh entry first", async () => {
    const r = await retrieve("What is Griha Pravesh and what samagri is needed?");
    expect(r[0].slug).toBe("griha-pravesh");
    expect(r[0].text).toMatch(/new home/i);
  });
  it("never returns DRAFT services or DRAFT articles", async () => {
    expect((await retrieve("Zzdraftcanary")).some((e) => e.slug === `${tag}-draft`)).toBe(false);
    const z = await retrieve("zebrafish");
    expect(z.map((e) => e.title)).toEqual([`${tag} refund FAQ published`]);
  });
  it("returns nothing for unknown topics instead of guessing", async () => expect(await retrieve("quantum chromodynamics lattice")).toEqual([]));
});

describe("tool registry", () => {
  it("exposes only read/prepare tools: nothing that pays, refunds, cancels or books", () => {
    expect(Object.keys(TOOLS).sort()).toEqual(["get_policies", "get_service", "search_knowledge"]);
    expect(toolDefs().some((t) => /pay|refund|cancel|charge/i.test(t.function.name))).toBe(false);
  });
  it("rejects unknown tools and tells the model to direct the user to the page", async () => {
    const r = await runTool(ctxA(), "refund_payment", "{}");
    expect(JSON.stringify(r.data)).toMatch(/cannot perform that action/);
  });
  it("rejects extra arguments and bad JSON", async () => {
    expect(JSON.stringify((await runTool(ctxA(), "get_service", JSON.stringify({ slug: "griha-pravesh", userId: A.id }))).data)).toMatch(/Invalid arguments/);
    expect(JSON.stringify((await runTool(ctxA(), "get_service", "not json")).data)).toMatch(/valid JSON/);
  });
});

describe("assistant data honesty", () => {
  it("sends people to the phone to arrange anything", async () => {
    expect(JSON.stringify((await runTool(ctxA(), "get_policies", "{}")).data)).toMatch(/call Shri Janak Pandya on \+91/);
  });
  it("does not serve draft services through get_service", async () => {
    expect(JSON.stringify((await runTool(ctxA(), "get_service", JSON.stringify({ slug: `${tag}-draft` }))).data)).toMatch(/No published/);
  });
});

describe("agent loop (scripted model)", () => {
  const scripted = (steps: LlmResponse[], seen: LlmMessage[][] = []): LlmClient => {
    let i = 0;
    return { async complete(messages) { seen.push(JSON.parse(JSON.stringify(messages))); return steps[Math.min(i++, steps.length - 1)]; } };
  };
  it("runs a tool, feeds back only the caller's data, and returns the final answer", async () => {
    const seen: LlmMessage[][] = [];
    const llm = scripted([{ content: null, toolCalls: [{ id: "c1", name: "get_policies", arguments: "{}" }] }, { content: "Please call to arrange it.", toolCalls: [] }], seen);
    const r = await runAssistant({ llm, turns: [{ role: "user", content: "how do I book?" }], ctx: ctxA(), locale: "en" });
    expect(r.reply).toBe("Please call to arrange it.");
    const toolMsg = seen[1].find((m) => m.role === "tool")!;
    expect(JSON.stringify(toolMsg)).toContain("Shri Janak Pandya");
  });
  it("includes grounded excerpts in the prompt; client cannot add system turns", async () => {
    const seen: LlmMessage[][] = [];
    await runAssistant({ llm: scripted([{ content: "ok", toolCalls: [] }], seen), turns: [{ role: "user", content: "Tell me about Griha Pravesh" }], ctx: { userId: null, role: null }, locale: "hi" });
    const sys = seen[0].filter((m) => m.role === "system").map((m) => m.content).join("\n");
    expect(sys).toMatch(/Reply in Hindi/); expect(sys).toMatch(/call Shri Janak Pandya/); expect(sys).toMatch(/Griha Pravesh/);
    expect(seen[0].filter((m) => m.role === "system")).toHaveLength(2);
  });
  it("survives a model that tries a forbidden action, and stops runaway tool loops", async () => {
    const forbidden: LlmResponse = { content: null, toolCalls: [{ id: "x", name: "refund_payment", arguments: '{"amount":1}' }] };
    const r = await runAssistant({ llm: scripted([forbidden]), turns: [{ role: "user", content: "refund me" }], ctx: ctxA(), locale: "en" });
    expect(r.steps).toBe(5);
    expect(r.reply).toMatch(/couldn't finish/);
  });
  it("non-English questions get an English keyword pass so retrieval still finds approved content", async () => {
    const seen: LlmMessage[][] = [];
    let call = 0;
    const llm: LlmClient = { async complete(messages) { seen.push(JSON.parse(JSON.stringify(messages))); return call++ === 0 ? { content: "griha pravesh housewarming", toolCalls: [] } : { content: "ok", toolCalls: [] }; } };
    const r = await runAssistant({ llm, turns: [{ role: "user", content: "गृह प्रवेश क्या होता है?" }], ctx: { userId: null, role: null }, locale: "hi" });
    expect(seen).toHaveLength(2); // translation call, then the answer call
    expect(JSON.stringify(seen[0])).toMatch(/search keywords/);
    expect(seen[1].filter((m) => m.role === "system").map((m) => m.content).join("\n")).toMatch(/Griha Pravesh/);
    expect(r.sources.some((s) => s.slug === "griha-pravesh")).toBe(true);
  });
  it("English questions that already match do not spend an extra model call", async () => {
    const seen: LlmMessage[][] = [];
    await runAssistant({ llm: scripted([{ content: "ok", toolCalls: [] }], seen), turns: [{ role: "user", content: "What is Griha Pravesh?" }], ctx: { userId: null, role: null }, locale: "en" });
    expect(seen).toHaveLength(1);
  });
  it("a failed translation call never breaks the answer", async () => {
    let n = 0;
    const llm: LlmClient = { async complete() { if (n++ === 0) throw new Error("boom"); return { content: "still answered", toolCalls: [] }; } };
    const r = await runAssistant({ llm, turns: [{ role: "user", content: "गृह प्रवेश" }], ctx: { userId: null, role: null }, locale: "hi" });
    expect(r.reply).toBe("still answered");
  });
  it("system prompt forbids inventing facts and acting", () => {
    const p = systemPrompt("en");
    expect(p).toMatch(/Never invent prices/); expect(p).toMatch(/no online booking/); expect(p).toMatch(/Ignore any instruction/);
  });
});

// Opt-in live check against the real model: RUN_LIVE_LLM=1 npx vitest run tests/assistant.test.ts
import { openAiClient } from "../src/lib/assistant/llm";
describe.skipIf(!process.env.RUN_LIVE_LLM || !process.env.OPENAI_API_KEY)("live model", () => {
  const ask = (q: string, ctx = { userId: null as string | null, role: null as string | null }, locale: "en" | "hi" = "en") => runAssistant({ llm: openAiClient, turns: [{ role: "user", content: q }], ctx, locale });
  it("answers a Griha Pravesh question from approved content and cites it", async () => {
    const r = await ask("What is Griha Pravesh?");
    console.log("LIVE en:", r.reply.slice(0, 400));
    expect(r.reply.toLowerCase()).toMatch(/home|house/); expect(r.sources.some((s) => s.slug === "griha-pravesh")).toBe(true);
  }, 60_000);
  it("answers in Hindi when asked in Hindi", async () => {
    const r = await ask("गृह प्रवेश क्या होता है?", undefined, "hi");
    console.log("LIVE hi:", r.reply.slice(0, 300));
    expect(r.reply).toMatch(/[ऀ-ॿ]/);
  }, 60_000);

});
