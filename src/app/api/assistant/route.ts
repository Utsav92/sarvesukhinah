import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { hit, clientIp } from "@/lib/security/ratelimit";
import { runAssistant, LOCALES } from "@/lib/assistant/agent";
import { assistantConfigured, openAiClient } from "@/lib/assistant/llm";

const body = z.object({
  locale: z.enum(Object.keys(LOCALES) as [keyof typeof LOCALES, ...(keyof typeof LOCALES)[]]).default("en"),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(2000) })).min(1).max(20), // clients can never inject system/tool turns
});

export async function POST(req: Request) {
  if (Number(req.headers.get("content-length") ?? 0) > 60_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (!assistantConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const session = await auth();
  const who = session?.user?.id ?? `ip:${clientIp(req.headers)}`;
  if (!(await hit(`assistant:${who}`, session?.user ? 30 : 12, 10 * 60_000)).allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  try {
    // Identity is taken from the session here, never from the request body or the model.
    const r = await runAssistant({ llm: openAiClient, turns: parsed.data.messages, locale: parsed.data.locale, ctx: { userId: session?.user?.id ?? null, role: session?.user?.role ?? null } });
    return NextResponse.json({ reply: r.reply, links: r.links, sources: r.sources });
  } catch (e) {
    console.error("assistant failed", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
