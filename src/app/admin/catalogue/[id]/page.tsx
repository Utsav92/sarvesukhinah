import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { serviceEditSchema, PLACEHOLDER } from "@/lib/content";
import { Page, Err, Ok, field, btn } from "@/lib/ui";

async function save(id: string, fd: FormData) {
  "use server";
  const admin = await requireRole("ADMIN");
  const v = serviceEditSchema.safeParse(Object.fromEntries(fd));
  if (!v.success) redirect(`/admin/catalogue/${id}?error=${encodeURIComponent(v.error.issues.map((i) => i.message).join(" · "))}`);
  const d = v.data;
  const before = await db.service.findUnique({ where: { id }, select: { status: true, summary: true } });
  await db.service.update({ where: { id }, data: { summary: d.summary || PLACEHOLDER, significance: d.significance || null, samagri: d.samagri, aliases: d.aliases, seoTitle: d.seoTitle || null, seoDescription: d.seoDescription || null, status: d.status } });
  await audit(admin.id, "catalogue.updated", id, { fromStatus: before?.status, toStatus: d.status });
  revalidatePath(`/admin/catalogue/${id}`);
  redirect(`/admin/catalogue/${id}?ok=Saved.`);
}

async function Content({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireRole("ADMIN");
  const { id } = await params; const sp = await searchParams;
  const s = await db.service.findUnique({ where: { id }, include: { category: true } });
  if (!s) notFound();
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl">{s.title}</h1>
      <p className="text-charcoal/70">{s.category.title} · /services/{s.slug}</p>
      <div className="mt-4"><Err msg={sp.error} /><Ok msg={sp.ok} /></div>
      <form action={save.bind(null, id)} className="space-y-4">
        <div><label htmlFor="summary" className="font-medium">Summary (shown to customers and used by the assistant)</label><textarea id="summary" name="summary" rows={3} defaultValue={s.summary === PLACEHOLDER ? "" : s.summary} className={field} /></div>
        <div><label htmlFor="significance" className="font-medium">Good to know (regional variation, significance)</label><textarea id="significance" name="significance" rows={3} defaultValue={s.significance ?? ""} className={field} /></div>
        <div><label htmlFor="samagri" className="font-medium">Typical samagri (one per line)</label><textarea id="samagri" name="samagri" rows={5} defaultValue={s.samagri.join("\n")} className={field} /></div>
        <div><label htmlFor="aliases" className="font-medium">Regional names (comma separated)</label><input id="aliases" name="aliases" defaultValue={s.aliases.join(", ")} className={field} /></div>
        <div><label htmlFor="seoTitle" className="font-medium">SEO title</label><input id="seoTitle" name="seoTitle" defaultValue={s.seoTitle ?? ""} className={field} /></div>
        <div><label htmlFor="seoDescription" className="font-medium">SEO description</label><input id="seoDescription" name="seoDescription" defaultValue={s.seoDescription ?? ""} className={field} /></div>
        <div><label htmlFor="status" className="font-medium">Status</label><select id="status" name="status" defaultValue={s.status} className={field}>{["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"].map((x) => <option key={x}>{x}</option>)}</select></div>
        <button className={btn}>Save</button>
      </form>
    </div>
  );
}
export default function P(props: PageProps<"/admin/catalogue/[id]">) { return <Page><Content params={props.params} searchParams={props.searchParams} /></Page>; }
