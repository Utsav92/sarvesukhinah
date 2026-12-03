// Writes a short description for every ceremony that only has the placeholder, using OpenAI, marks it as an AI draft
// (copySource = "ai-draft") and publishes it. Idempotent: only touches services still on the placeholder.
import "dotenv/config";
import { db } from "../src/lib/db";
import { PLACEHOLDER } from "../src/lib/content";

const SYSTEM = `You write short, neutral descriptions of Hindu ceremonies for a booking website so a customer understands what each ceremony is.
Rules:
- 1 to 2 sentences, 120 to 230 characters. Plain, warm, respectful English.
- Say what the ceremony is and when or why it is commonly performed.
- Use hedged wording ("commonly", "traditionally", "often"); customs differ by region, family tradition and pandit.
- NEVER promise outcomes (health, wealth, marriage, luck, success). No guarantees.
- Do not give mantra text, specific dates, prices, or invented details. If the name is ambiguous or you are unsure, describe the ceremony in general terms.
- Do not mention any website, company or pandit.
Respond as JSON {"<slug>": "<description>", ...} using exactly the given slugs.`;

const BAD = /guarantee|assured|ensures? (success|wealth|health|marriage)|₹|\bprice|\bbook (now|today)\b/i;
const ok = (t: unknown): t is string => typeof t === "string" && t.trim().length >= 80 && t.trim().length <= 300 && !BAD.test(t) && t.trim() !== PLACEHOLDER;

async function ask(batch: { slug: string; title: string; aliases: string[]; category: { title: string } }[]) {
  const r = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4.1", response_format: { type: "json_object" }, messages: [{ role: "system", content: SYSTEM }, { role: "user", content: batch.map((b) => `${b.slug} | ${b.title}${b.aliases.length ? ` (also: ${b.aliases.join(", ")})` : ""} | category: ${b.category.title}`).join("\n") }] }), signal: AbortSignal.timeout(180_000) });
  if (!r.ok) throw new Error(`OpenAI ${r.status}`);
  return JSON.parse(((await r.json()) as { choices: { message: { content: string } }[] }).choices[0].message.content) as Record<string, string>;
}

const todo = await db.service.findMany({ where: { summary: PLACEHOLDER }, select: { id: true, slug: true, title: true, aliases: true, category: { select: { title: true } } }, orderBy: { slug: "asc" } });
console.log(`${todo.length} ceremonies need a description`);
let done = 0; const retry: typeof todo = [];
async function run(list: typeof todo) {
  for (let i = 0; i < list.length; i += 20) {
    const batch = list.slice(i, i + 20);
    const d = await ask(batch).catch((e) => { console.log("batch failed:", e.message); return {} as Record<string, string>; });
    for (const s of batch) {
      const t = d[s.slug];
      if (!ok(t)) { retry.push(s); continue; }
      await db.service.update({ where: { id: s.id }, data: { summary: t.trim(), status: "PUBLISHED", copySource: "ai-draft" } });
      done++;
    }
    console.log(`progress ${done}/${todo.length}`);
  }
}
await run(todo);
if (retry.length) { const again = [...retry]; retry.length = 0; console.log(`retrying ${again.length} that failed validation`); await run(again); }
if (retry.length) console.log("STILL FAILED:", retry.map((r) => r.slug).join(", "));
await db.auditLog.create({ data: { actorId: "cli", action: "catalogue.ai_descriptions", meta: { written: done, model: "gpt-4.1", reason: "Owner requested AI-written short descriptions for all ceremonies" } } });
console.log(`finished: ${done} written, ${retry.length} failed`);
await db.$disconnect();
