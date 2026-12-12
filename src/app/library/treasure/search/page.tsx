import type { Metadata } from "next";
import Link from "next/link";
import { Kinetic } from "@/components/kinetic";
import { TreasureSearch } from "@/components/treasure";

export const metadata: Metadata = { title: "Search · Treasure · Divine Library", description: "Search every text in the Treasure at once." };

export default function SearchPage() {
  return (
    <>
      <header className="mx-auto max-w-3xl px-4 pb-6 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / <Link href="/library/treasure" className="underline underline-offset-4">Treasure</Link> / Search</p>
        <h1 className="mt-3 text-[clamp(2.5rem,7vw,5rem)] leading-[0.95]"><Kinetic text="Search" /></h1>
      </header>
      <TreasureSearch />
    </>
  );
}
