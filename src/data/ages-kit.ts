// Shared helper for the Vision of the Ages growth batches. Each record is written in my own words from public reference works
// (its Wikipedia pages are listed) and is a first draft that has not been reviewed by a scholar.
import type { AgeEvent, Evidence, Track } from "./ages";

const EV: Record<string, Evidence> = { H: "Historically documented", A: "Archaeologically supported", E: "Scholarly estimated", T: "Traditionally dated", S: "Scripturally described", C: "Contested interpretation", Z: "Astronomically calculated", O: "Officially scheduled", F: "Scripturally foretold", R: "Traditionally recurring" };
const wiki = (t: string): [string, string] => [`Wikipedia: ${t.replace(/_/g, " ")}`, `https://en.wikipedia.org/wiki/${encodeURIComponent(t)}`];

export function kit() {
  const out: AgeEvent[] = [];
  // e(era, sub, year, title, when, evidence letters, category numbers (1-based), text, why, wikipedia page names)
  function e(era: number, sub: string, year: number, title: string, when: string, ev: string, cats: number[], text: string, why: string, src: string[]) {
    const track: Track = era === 0 ? "traditional" : era === 19 ? "future" : "history";
    out.push({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) + "-" + era, era, sub, track, year, title, when, evidence: [...ev].map((c) => EV[c]), cats, text, why, sources: src.map(wiki) });
  }
  return { e, out };
}
