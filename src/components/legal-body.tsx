import type { ReactNode } from "react";
/** Minimal, safe renderer: "## heading", "- bullet", blank-line paragraphs. Never injects HTML. */
export function LegalBody({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  text.split(/\n{2,}/).forEach((chunk, i) => {
    const lines = chunk.split("\n");
    if (lines[0].startsWith("## ")) { blocks.push(<h2 key={`h${i}`} className="mt-8 text-2xl">{lines[0].slice(3)}</h2>); lines.shift(); }
    if (lines.length === 0) return;
    if (lines.every((l) => l.startsWith("- "))) blocks.push(<ul key={`u${i}`} className="mt-2 list-disc space-y-1 pl-5">{lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul>);
    else blocks.push(<p key={`p${i}`} className="mt-2 whitespace-pre-line">{lines.join("\n")}</p>);
  });
  return <>{blocks}</>;
}
