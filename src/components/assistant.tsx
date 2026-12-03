"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const LANGS: [string, string][] = [["en", "English"], ["hi", "हिन्दी"], ["gu", "ગુજરાતી"], ["mr", "मराठी"], ["ta", "தமிழ்"], ["te", "తెలుగు"], ["kn", "ಕನ್ನಡ"], ["ml", "മലയാളം"], ["bn", "বাংলা"]];
type Msg = { role: "user" | "assistant"; content: string; links?: { label: string; href: string }[] };

export function Assistant() {
  const [open, setOpen] = useState(false);
  const [locale, setLocale] = useState("en");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<"ok" | "off">("ok");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, busy]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim(); if (!text || busy) return;
    const next = [...msgs, { role: "user" as const, content: text }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const r = await fetch("/api/assistant", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ locale, messages: next.slice(-12).map(({ role, content }) => ({ role, content })) }) });
      if (r.status === 503) { setStatus("off"); return; }
      const j = await r.json().catch(() => ({}));
      const reply = r.ok ? j.reply : r.status === 429 ? "You're sending messages quickly. Please wait a few minutes and try again." : "Sorry, the assistant is unavailable right now. Please try again shortly.";
      setMsgs([...next, { role: "assistant", content: reply, links: r.ok ? j.links : undefined }]);
    } catch { setMsgs([...next, { role: "assistant", content: "Network problem. Please try again." }]); }
    finally { setBusy(false); }
  }

  if (!open) return <button onClick={() => setOpen(true)} aria-label="Open SarveSukhinah assistant" className="morph-chip fixed bottom-3 right-3 z-50 rounded-full bg-maroon px-4 py-2.5 text-sm font-semibold text-ivory shadow-lg sm:bottom-4 sm:right-4 sm:px-5 sm:py-3 sm:text-base">Ask<span className="hidden sm:inline"> SarveSukhinah</span></button>;
  return (
    <section aria-label="SarveSukhinah assistant" className="fixed bottom-4 right-4 z-50 flex h-[32rem] max-h-[85vh] w-[22rem] max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-sandstone bg-ivory shadow-2xl">
      <header className="flex items-center justify-between rounded-t-2xl bg-maroon px-4 py-2 text-ivory">
        <b>Assistant</b>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="as-lang">Language</label>
          <select id="as-lang" value={locale} onChange={(e) => setLocale(e.target.value)} className="rounded bg-ivory px-1 py-0.5 text-sm text-charcoal">{LANGS.map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select>
          <button onClick={() => setOpen(false)} aria-label="Close assistant" className="px-1 text-xl leading-none">×</button>
        </div>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
        {status === "off" && <p className="rounded-lg bg-sandstone/60 p-3">The assistant isn’t available yet. You can still browse ceremonies.</p>}
        {msgs.length === 0 && status === "ok" && <p className="rounded-lg bg-sandstone/60 p-3">Ask about a ceremony. To arrange one, call Shri Janak Pandya. Answers can be wrong; Shri Janak Pandya confirms the exact rituals.</p>}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "text-right" : ""}>
            <p className={`inline-block max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-left ${m.role === "user" ? "bg-maroon text-ivory" : "bg-white"}`}>{m.content}</p>
            {m.links?.filter((l) => l.href.startsWith("/")).map((l) => <div key={l.href}><Link href={l.href} className="mt-1 inline-block rounded-full bg-saffron px-3 py-1 font-medium text-charcoal">{l.label}</Link></div>)}
          </div>))}
        {busy && <p className="text-charcoal/60" role="status">Thinking…</p>}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-sandstone p-2">
        <label className="sr-only" htmlFor="as-in">Message</label>
        <input id="as-in" value={input} onChange={(e) => setInput(e.target.value)} maxLength={2000} disabled={status === "off"} placeholder="Type your question" className="min-w-0 flex-1 rounded-full border border-sandstone bg-white px-3 py-2" />
        <button disabled={busy || status === "off"} className="rounded-full bg-maroon px-4 py-2 font-semibold text-ivory disabled:opacity-50">Send</button>
      </form>
    </section>
  );
}
