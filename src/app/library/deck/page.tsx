import type { Metadata } from "next";
import Link from "next/link";
import { Deck } from "@/components/library";
import { Kinetic } from "@/components/kinetic";
import { FIGURES, GROUPS } from "@/data/library";

export const metadata: Metadata = { title: "The Deck · Divine Library", description: "Every card in the Divine Library. Filter by deck, search by name and tap a card to read it." };

export default function DeckPage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / The Deck</p>
        <h1 className="mt-3 text-[clamp(3rem,8vw,6rem)] leading-[0.95]"><Kinetic text="The Deck" /></h1>
        <p className="lead mt-5 max-w-xl">{FIGURES.length.toLocaleString("en-US")} cards in {Object.keys(GROUPS).length} decks. Turn the wheel to shuffle through them, then press the centre to read a card.</p>
      </header>
      <Deck />
    </>
  );
}
