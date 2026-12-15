import type { Metadata } from "next";
import Link from "next/link";
import { Kinetic } from "@/components/kinetic";
import { FreeYourMind } from "@/components/free-your-mind";

export const metadata: Metadata = { title: "Sacred Echoes · Divine Library", description: "Twelve deities in 3D and 36 recordings: a sacred chant for each, and the story of each in English and Hindi." };

export default function FreeYourMindPage() {
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / Sacred Echoes</p>
        <h1 className="mt-3 text-[clamp(3rem,8vw,6rem)] leading-[0.95]"><Kinetic text="Sacred Echoes" /></h1>
        <p className="lead mt-5 max-w-xl">Sit with a deity in three dimensions. Turn the figure, listen to a sacred chant, and hear the story in English or Hindi. <a href="#songs" className="underline underline-offset-4">Jump to the recordings</a>.</p>
      </header>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6"><FreeYourMind /></section>
    </>
  );
}
