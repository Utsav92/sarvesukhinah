import type { Metadata } from "next";
import Link from "next/link";
import { Kinetic } from "@/components/kinetic";
import { ConsciousMind } from "@/components/conscious-mind";
import { CATEGORIES, HARD_PROBLEM, IMPLICATIONS } from "@/data/conscious-mind";
import { LAND } from "@/data/landscape";

export const metadata: Metadata = { title: "Conscious Mind · Divine Library", description: "A map of the main ways people explain consciousness, from materialism to idealism and Vedanta, with each family explained in plain words and linked to the others." };

export default function ConsciousMindPage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / Conscious Mind</p>
        <h1 className="mt-1 text-[clamp(2rem,4.5vw,3.25rem)] leading-[1]"><Kinetic text="Conscious Mind" /></h1>
        <p className="lead mt-2 max-w-3xl text-base">{HARD_PROBLEM} <span className="text-sm opacity-70">{CATEGORIES.length} families, {LAND.filter((n) => n.kind === "idea").length} ideas and {IMPLICATIONS.length} questions about life, counted from the data.</span></p>
      </header>
      <div id="map" className="mx-auto max-w-7xl scroll-mt-28 px-4 pb-6 sm:px-6"><ConsciousMind /></div>
      <footer className="mx-auto max-w-7xl px-4 pb-20 text-xs text-ivory/60 sm:px-6">
        <p>The idea of mapping consciousness as families of explanation and their meaning for life, and the names and grouping of the entries on the map, follow the Landscape of Consciousness published by Closer To Truth (Robert Lawrence Kuhn and Àlex Gómez-Marín), and every entry links back to it. The explanations on this page were written separately for SarveSukhinah and are short summaries, not copies of that work. The schools are described by what their own thinkers claim, and a view being listed here does not mean it is true. Where evidence is thin or contested, the page says so.</p>
      </footer>
    </>
  );
}
