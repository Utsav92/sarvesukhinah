import type { Metadata } from "next";
import Link from "next/link";
import { Kinetic } from "@/components/kinetic";
import { TreasureHome } from "@/components/treasure-home";

export const metadata: Metadata = { title: "Treasure · Divine Library", description: "The scriptures themselves: Vedas, epics and more, chapter by chapter, from open datasets." };

export default function TreasurePage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / Treasure</p>
        <h1 className="mt-3 text-[clamp(3rem,8vw,6rem)] leading-[0.95]"><Kinetic text="Treasure" /></h1>
        <p className="lead mt-5 max-w-xl">The texts themselves, chapter by chapter, from open datasets with the source shown on every page.</p>
      </header>
      <TreasureHome />
    </>
  );
}
