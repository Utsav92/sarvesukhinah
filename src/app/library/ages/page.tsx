import type { Metadata } from "next";
import Link from "next/link";
import { Ages } from "@/components/ages";
import { Kinetic } from "@/components/kinetic";
import { ERAS, EVENTS } from "@/data/ages-all";

export const metadata: Metadata = { title: "Vision of the Ages · Divine Library", description: "A timeline of Sanatana Dharma in twenty categories, with traditional chronology, documented history and foretold events kept apart, and the evidence for each stated." };

export default function AgesPage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-4 pt-6 sm:px-6 sm:pt-8">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / Vision of the Ages</p>
        <h1 className="mt-1 text-[clamp(2rem,4.5vw,3.25rem)] leading-[1]"><Kinetic text="Vision of the Ages" /></h1>
        <p className="lead mt-2 max-w-3xl text-base">The long story of Dharma, from the cycles of the Puranas to today. Every record says what kind of evidence stands behind it. <span className="text-sm opacity-70">{EVENTS.length} records in {ERAS.length} eras, counted from the data: {EVENTS.filter((e) => e.track === "traditional").length} traditional, {EVENTS.filter((e) => e.track === "history").length} documented, {EVENTS.filter((e) => e.track === "future").length} foretold or scheduled. A growing first set, not the whole of the tradition.</span></p>
      </header>
      <div className="mx-auto max-w-7xl px-4 pb-10 sm:px-6"><Ages /></div>
    </>
  );
}
