import { z } from "zod";
import { db } from "@/lib/db";
import { retrieve } from "@/lib/assistant/retrieval";
import { PHONES_TEXT } from "@/lib/site";

/** Read-only: the assistant can only read approved content. Arranging anything happens on the phone. */
export type ToolCtx = { userId: string | null; role: string | null };
export type ToolLink = { label: string; href: string };
export type ToolResult = { data: unknown; links?: ToolLink[]; sources?: { kind: string; slug?: string; title: string }[] };

type Tool = { description: string; parameters: Record<string, unknown>; schema: z.ZodType; run: (ctx: ToolCtx, args: never) => Promise<ToolResult> };
const obj = (properties: Record<string, unknown>, required: string[] = []) => ({ type: "object", properties, required, additionalProperties: false });
const slug = z.string().min(1).max(120).regex(/^[a-z0-9-]+$/);

export const TOOLS: Record<string, Tool> = {
  search_knowledge: {
    description: "Search approved SarveSukhinah ceremony descriptions and help articles. Use English keywords.",
    parameters: obj({ query: { type: "string" } }, ["query"]),
    schema: z.object({ query: z.string().min(2).max(200) }).strict(),
    async run(_c, a: { query: string }) {
      const ex = await retrieve(a.query, 4);
      return { data: ex.length ? ex.map((e) => ({ title: e.title, slug: e.slug, text: e.text })) : { note: "No approved content matched. Say you don't have approved information on this." }, sources: ex.map((e) => ({ kind: e.kind, slug: e.slug, title: e.title })) };
    },
  },
  get_service: {
    description: "Get details of one published ceremony by slug.",
    parameters: obj({ slug: { type: "string" } }, ["slug"]),
    schema: z.object({ slug }).strict(),
    async run(_c, a: { slug: string }) {
      const s = await db.service.findFirst({ where: { slug: a.slug, status: "PUBLISHED" }, });
      if (!s) return { data: { error: "No published ceremony with that slug." } };
      return { data: { title: s.title, aliases: s.aliases, summary: s.summary, significance: s.significance, samagri: s.samagri, pricing: "Prices are not published. Ask the user to call Shri Janak Pandya." }, sources: [{ kind: "service", slug: s.slug, title: s.title }], links: [{ label: s.title, href: `/services/${s.slug}` }] };
    },
  },
  get_policies: {
    description: "How to arrange a ceremony or consultation.",
    parameters: obj({}),
    schema: z.object({}).strict(),
    async run() {
      return { data: { booking: `There is no online booking or payment. To arrange a puja, homam, sanskar, astrology or Vastu consultation, call Shri Janak Pandya on ${PHONES_TEXT}.` } };
    },
  },
};

export const toolDefs = () => Object.entries(TOOLS).map(([name, t]) => ({ type: "function" as const, function: { name, description: t.description, parameters: t.parameters } }));

export async function runTool(ctx: ToolCtx, name: string, rawArgs: string): Promise<ToolResult> {
  const tool = TOOLS[name];
  if (!tool) return { data: { error: `Unknown tool '${name}'. You cannot perform that action; direct the user to the relevant page instead.` } };
  let parsed: unknown;
  try { parsed = rawArgs ? JSON.parse(rawArgs) : {}; } catch { return { data: { error: "Arguments were not valid JSON." } }; }
  const v = tool.schema.safeParse(parsed); // strict: unknown keys (e.g. a smuggled userId) are rejected
  if (!v.success) return { data: { error: "Invalid arguments: " + v.error.issues.map((i) => i.message).join("; ") } };
  try { return await tool.run(ctx, v.data as never); } catch { return { data: { error: "That lookup failed." } }; }
}
