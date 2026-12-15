import { SUB_ESSAYS, ERA_ESSAYS } from "@/data/ages-essays";
import { describe, expect, it } from "vitest";
import { STORIES } from "@/data/library-stories";
import { TEXTS } from "@/data/library-texts";
import { EVENTS, CATEGORIES } from "@/data/ages-all";
import texts from "../public/library/texts.json";
import { CORE_KINDS, FACTS, HOW, KINDS, parse } from "@/data/library-relations";
import { RELATIONS, sectionsOf, byId, FIGURES, written, findPath, JOURNEYS, LINKS } from "@/data/library";

describe("divine library data", () => {
  it("has unique figures and no dangling references", () => {
    expect(byId.size).toBe(FIGURES.length);
    for (const [a, b] of LINKS) expect([byId.has(a), byId.has(b), a !== b], `${a}-${b}`).toEqual([true, true, true]);
    for (const j of JOURNEYS) for (const id of j.steps) expect(byId.has(id), id).toBe(true);
  });
  it("only has stories for real cards", () => {
    for (const id of Object.keys(STORIES)) expect(byId.has(id), id).toBe(true);
  });
  it("gives every first-draft connection a kind", () => {
    const typed = new Set(parse(CORE_KINDS).map(([a, , b]) => [a, b].sort().join()));
    for (const [a, b] of LINKS.slice(0, 100)) expect(typed.has([a, b].sort().join()), `${a} ${b}`).toBe(true);
  });
  it("only names real cards and kinds", () => {
    for (const [a, kind, b] of [...parse(CORE_KINDS), ...parse(FACTS)]) expect([byId.has(a), kind in KINDS, byId.has(b)], `${a} ${kind} ${b}`).toEqual([true, true, true]);
    for (const r of RELATIONS) expect([r.kind in KINDS, r.from !== r.to], `${r.from} ${r.kind} ${r.to}`).toEqual([true, true]);
  });
  it("files family under the right headings", () => {
    const get = (id: string, title: string) => sectionsOf(id).find((s) => s.title === title)?.others.map((o) => o.id) ?? [];
    expect(get("rama", "Father")).toContain("dasharatha");
    expect(get("shiva", "Consorts")).toContain("parvati");
    expect(get("shiva", "Vahana")).toContain("nandi");
    expect(get("vishnu", "Avatars")).toContain("krishna");
    expect(get("ravana", "Slain by")).toContain("rama");
    expect(get("kunti", "Sons")).toContain("arjuna");
  });
  it("says how, and every retelling belongs to a real connection", () => {
    const real = new Set(RELATIONS.map((r) => `${r.from} ${r.kind} ${r.to}`));
    for (const k of Object.keys(HOW)) expect(real.has(k), k).toBe(true);
    for (const f of FIGURES) for (const s of sectionsOf(f.id)) for (const o of s.others) expect(o.how).not.toContain("undefined");
    expect(sectionsOf("karna").find((s) => s.title === "Slain by")!.others[0].how).toContain("chariot wheel");
  });
  it("only uses known relations", () => {
    for (const [, , text] of LINKS) expect(text).not.toContain("undefined");
  });
  it("can connect every hand-written figure to every other", () => {
    for (const f of written.slice(1)) expect(findPath(FIGURES[0].id, f.id), f.id).not.toBeNull();
  });
  it("has real cards and fetched Sanskrit for every text", () => {
    for (const t of TEXTS) {
      for (const c of t.cards) expect(byId.has(c), `${t.id} ${c}`).toBe(true);
      expect((texts as Record<string, { lines: string[] }>)[t.id]?.lines.length, t.id).toBeGreaterThan(2);
    }
  });
  it("keeps Vision of the Ages records real: known figures and texts, sources, all 20 categories", () => {
    const t = new Set(TEXTS.map((x) => x.id)), ids = EVENTS.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const e of EVENTS) {
      for (const p of e.people ?? []) expect(byId.has(p), `${e.id} ${p}`).toBe(true);
      for (const x of e.texts ?? []) expect(t.has(x), `${e.id} ${x}`).toBe(true);
      expect(e.sources.length, e.id).toBeGreaterThan(0);
      expect(e.evidence.length, e.id).toBeGreaterThan(0);
    }
    for (let c = 1; c <= CATEGORIES.length; c++) expect(EVENTS.some((e) => e.cats.includes(c)), `category ${c}`).toBe(true);
  });
});

it("has an essay for every era and sub-category", () => {
  const keys = new Set(EVENTS.map((e) => `${e.era}|${e.sub}`));
  for (const k of keys) expect(SUB_ESSAYS[k], k).toBeTruthy();
  expect(ERA_ESSAYS.length).toBe(20);
  for (const e of ERA_ESSAYS) expect(e.length).toBeGreaterThanOrEqual(3);
});
