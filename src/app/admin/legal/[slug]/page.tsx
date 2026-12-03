import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { publishBlockers } from "@/lib/legal";
import { Page, Err, Ok, field, btn } from "@/lib/ui";

async function save(slug: string, fd: FormData) {
  "use server";
  const admin = await requireRole("ADMIN");
  const body = String(fd.get("body") ?? "").slice(0, 40_000), title = String(fd.get("title") ?? "").trim().slice(0, 120);
  const reviewedBy = String(fd.get("reviewedBy") ?? "").trim().slice(0, 200) || null;
  const want = fd.get("intent") === "publish" ? "PUBLISHED" : "DRAFT";
  if (!title || body.trim().length < 20) redirect(`/admin/legal/${slug}?error=${encodeURIComponent("Title and content are required.")}`);
  const s = await db.companySettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  const blockers = want === "PUBLISHED" ? publishBlockers(body, s, reviewedBy) : [];
  const status = want === "PUBLISHED" && blockers.length === 0 ? "PUBLISHED" : "DRAFT"; // enforced server-side, not just in the UI
  await db.legalPage.update({ where: { slug }, data: { title, body, status, reviewedBy, reviewedAt: reviewedBy ? new Date() : null } });
  await audit(admin.id, status === "PUBLISHED" ? "legal.published" : "legal.saved", slug, { reviewedBy });
  revalidatePath(`/admin/legal/${slug}`); revalidatePath(`/legal/${slug}`);
  if (want === "PUBLISHED" && blockers.length) redirect(`/admin/legal/${slug}?error=${encodeURIComponent("Saved as draft. Can’t publish yet: " + blockers.join(" "))}`);
  redirect(`/admin/legal/${slug}?ok=${encodeURIComponent(status === "PUBLISHED" ? "Published." : "Saved as draft.")}`);
}

async function Content({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireRole("ADMIN");
  const { slug } = await params; const sp = await searchParams;
  const p = await db.legalPage.findUnique({ where: { slug } });
  if (!p) notFound();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">{p.title}</h1>
      <p className="text-charcoal/70">Status: <b>{p.status.toLowerCase()}</b></p>
      <div className="mt-4"><Err msg={sp.error} /><Ok msg={sp.ok} /></div>
      <form action={save.bind(null, slug)} className="space-y-4">
        <div><label htmlFor="title" className="font-medium">Title</label><input id="title" name="title" defaultValue={p.title} className={field} /></div>
        <div><label htmlFor="body" className="font-medium">Content</label><textarea id="body" name="body" rows={24} defaultValue={p.body} className={field + " font-mono text-sm"} />
          <p className="text-sm text-charcoal/70">Use “## Heading”, “- bullet”, blank lines between paragraphs. Replace every [[placeholder]] with reviewed wording. Tokens like {"{{legalName}}"} are filled from Platform settings.</p></div>
        <div><label htmlFor="reviewedBy" className="font-medium">Professionally reviewed by (name and role)</label><input id="reviewedBy" name="reviewedBy" defaultValue={p.reviewedBy ?? ""} className={field} /></div>
        <div className="flex gap-3"><button name="intent" value="draft" className="rounded-full border border-maroon px-5 py-2 text-maroon">Save draft</button><button name="intent" value="publish" className={btn}>Publish</button></div>
      </form>
    </div>
  );
}
export default function P(props: PageProps<"/admin/legal/[slug]">) { return <Page><Content params={props.params} searchParams={props.searchParams} /></Page>; }
