import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { articleSchema } from "@/lib/content";
import { Page, Err, Ok, field, btn } from "@/lib/ui";

async function save(id: string | null, fd: FormData) {
  "use server";
  const admin = await requireRole("ADMIN");
  const v = articleSchema.safeParse(Object.fromEntries(fd));
  if (!v.success) redirect(`/admin/knowledge?error=${encodeURIComponent(v.error.issues.map((i) => i.message).join(" · "))}`);
  const a = id ? await db.knowledgeArticle.update({ where: { id }, data: v.data }) : await db.knowledgeArticle.create({ data: v.data });
  await audit(admin.id, id ? "knowledge.updated" : "knowledge.created", a.id, { status: a.status });
  revalidatePath("/admin/knowledge");
  redirect("/admin/knowledge?ok=Saved.");
}

async function Content({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireRole("ADMIN");
  const sp = await searchParams;
  const list = await db.knowledgeArticle.findMany({ orderBy: { updatedAt: "desc" } });
  const form = (a?: (typeof list)[number]) => (
    <form action={save.bind(null, a?.id ?? null)} className="space-y-2 rounded-2xl border border-sandstone bg-white p-4">
      <label className="block font-medium" htmlFor={`t${a?.id ?? "new"}`}>Title</label><input id={`t${a?.id ?? "new"}`} name="title" defaultValue={a?.title} className={field} />
      <label className="block font-medium" htmlFor={`b${a?.id ?? "new"}`}>Content the assistant may use</label><textarea id={`b${a?.id ?? "new"}`} name="body" rows={5} defaultValue={a?.body} className={field} />
      <label className="block font-medium" htmlFor={`s${a?.id ?? "new"}`}>Status</label><select id={`s${a?.id ?? "new"}`} name="status" defaultValue={a?.status ?? "DRAFT"} className={field}>{["DRAFT", "PUBLISHED", "ARCHIVED"].map((x) => <option key={x}>{x}</option>)}</select>
      <button className={btn}>{a ? "Save" : "Add article"}</button>
    </form>);
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">Assistant knowledge base</h1>
      <p className="mt-1 text-charcoal/70">Only <b>published</b> articles can be retrieved by the assistant. Write only facts you’ve verified; don’t paste unreviewed text.</p>
      <div className="mt-4"><Err msg={sp.error} /><Ok msg={sp.ok} /></div>
      <h2 className="mt-4 text-xl">New article</h2>{form()}
      <h2 className="mt-8 text-xl">Articles</h2>
      <div className="mt-2 space-y-4">{list.map((a) => <div key={a.id}>{form(a)}</div>)}</div>
      {list.length === 0 && <p className="mt-2 text-charcoal/70">No articles yet.</p>}
    </div>
  );
}
export default function P(props: PageProps<"/admin/knowledge">) { return <Page><Content searchParams={props.searchParams} /></Page>; }
