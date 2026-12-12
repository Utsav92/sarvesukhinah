import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CardPage } from "@/components/library";
import { byId, FIGURES } from "@/data/library";

// every card is built ahead of time, so opening one is instant
export const generateStaticParams = () => FIGURES.map((f) => ({ id: f.id }));

export async function generateMetadata({ params }: PageProps<"/library/card/[id]">): Promise<Metadata> {
  const f = byId.get((await params).id);
  return f ? { title: `${f.name} · Divine Library`, description: f.about } : { title: "Divine Library" };
}

async function Content({ params }: PageProps<"/library/card/[id]">) {
  const f = byId.get((await params).id);
  if (!f) notFound();
  return <CardPage f={f} />;
}

export default function CardRoute(props: PageProps<"/library/card/[id]">) {
  return <Suspense fallback={<div className="min-h-[70vh]" role="status" aria-label="Loading" />}><Content {...props} /></Suspense>;
}
