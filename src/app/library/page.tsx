import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Library } from "@/components/library";
import { Kinetic } from "@/components/kinetic";
import { cardOfDay } from "@/lib/card-of-day";
import { istDay } from "@/lib/panchang";
import { FIGURES, GROUPS, LINKS } from "@/data/library";

export const metadata: Metadata = { title: "Divine Library", description: "Explore the gods, goddesses, avatars, sages and heroes of Sanatana Dharma: a linked map, guided journeys, a deck of cards and quizzes." };

async function Today() {
  await connection(); // the card of the day changes at midnight in India
  return <Library daily={cardOfDay(istDay(new Date()))} />;
}

export default function LibraryPage() {
  const stats: [string, number][] = [["cards", FIGURES.length], ["decks", Object.keys(GROUPS).length], ["connections", LINKS.length]];
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow">Sanatana Dharma, mapped</p>
        <div className="mt-3 grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <div>
            <h1 className="text-[clamp(3rem,8vw,6.5rem)] leading-[0.95]"><Kinetic text="Divine Library" /></h1>
            <p className="lead mt-5 max-w-xl">Meet the gods, goddesses, avatars, sages and heroes, and follow the threads that join them.</p>
          </div>
          <dl className="flex gap-8 border-l-[1.5px] border-[#c79a46]/60 pl-8">
            {stats.map(([label, n]) => <div key={label}><dd className="dl-stat">{n.toLocaleString("en-US")}</dd><dt className="mt-1 text-xs font-semibold uppercase tracking-widest opacity-60">{label}</dt></div>)}
          </dl>
        </div>
      </header>
      <Suspense fallback={<p className="px-4 py-12 text-center opacity-70" role="status">Loading…</p>}><Today /></Suspense>
    </>
  );
}
