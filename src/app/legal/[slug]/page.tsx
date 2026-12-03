import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { renderTokens } from "@/lib/legal";
import { LegalBody } from "@/components/legal-body";
import { Page, fmtDate } from "@/lib/ui";

export async function generateMetadata({ params }: PageProps<"/legal/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await db.legalPage.findFirst({ where: { slug, status: "PUBLISHED" }, select: { title: true } });
  return p ? { title: p.title, alternates: { canonical: `/legal/${slug}` } } : {};
}

async function Content({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await db.legalPage.findFirst({ where: { slug, status: "PUBLISHED" } });
  if (!p) notFound();
  const s = await db.companySettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  return (
    <article className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-4xl">{p.title}</h1>
      <p className="mt-1 text-sm text-charcoal/70">Last updated {fmtDate(p.updatedAt)}</p>
      <LegalBody text={renderTokens(p.body, s)} />
    </article>
  );
}
export default function P(props: PageProps<"/legal/[slug]">) { return <Page><Content params={props.params} /></Page>; }
