export type LlmMessage =
  | { role: "system" | "user"; content: string }
  | { role: "assistant"; content: string | null; tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[] }
  | { role: "tool"; tool_call_id: string; content: string };
export type LlmResponse = { content: string | null; toolCalls: { id: string; name: string; arguments: string }[] };
export interface LlmClient { complete(messages: LlmMessage[], tools: unknown[]): Promise<LlmResponse> }

export const assistantConfigured = () => !!process.env.OPENAI_API_KEY;

// Model is configurable via OPENAI_MODEL. Default verified to exist on the dev key. Only parameters accepted by all chat models are sent.
export const openAiClient: LlmClient = {
  async complete(messages, tools) {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY is not configured");
    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini", messages, tools, tool_choice: "auto", max_completion_tokens: 900 }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!r.ok) throw new Error(`OpenAI error ${r.status}`);
    const j = (await r.json()) as { choices: { message: { content: string | null; tool_calls?: { id: string; function: { name: string; arguments: string } }[] } }[] };
    const m = j.choices[0].message;
    return { content: m.content, toolCalls: (m.tool_calls ?? []).map((t) => ({ id: t.id, name: t.function.name, arguments: t.function.arguments })) };
  },
};
