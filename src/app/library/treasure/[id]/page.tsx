import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import INDEX from "@/data/treasure-index.json";
import { TreasureReader } from "@/components/treasure";

// every text is built ahead of time, so opening one is instant
export function generateStaticParams() { return INDEX.map((t) => ({ id: t.id })); }

export async function generateMetadata({ params }: PageProps<"/library/treasure/[id]">): Promise<Metadata> {
  const { id } = await params, t = INDEX.find((x) => x.id === id);
  return { title: `${t?.title ?? "Text"} · Treasure`, description: t?.note };
}

async function Content({ params }: PageProps<"/library/treasure/[id]">) {
  const { id } = await params;
  const t = INDEX.find((x) => x.id === id);
  if (!t) notFound();
  return (
    <>
      <header className="mx-auto max-w-7xl px-4 pb-6 pt-16 sm:px-6 sm:pt-24">
        <p className="eyebrow"><Link href="/library" className="underline underline-offset-4">Divine Library</Link> / <Link href="/library/treasure" className="underline underline-offset-4">Treasure</Link> / {t.title}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{t.title}</h1>
        {t.sa && <p lang="sa" className="mt-2 text-[#e3b861]">{t.sa}</p>}
        <p className="mt-3 text-ivory/80">{t.note}</p>
      </header>
      <TreasureReader id={id} />
    </>
  );
}

export default function TextRoute(props: PageProps<"/library/treasure/[id]">) {
  return <Suspense fallback={<div className="min-h-[70vh]" role="status" aria-label="Loading" />}><Content {...props} /></Suspense>;
}
