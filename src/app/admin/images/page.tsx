import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { generateImage, imageProvidersAvailable, dailyCap, type ImageProviderName } from "@/lib/images";
import { Page, Err, Ok, field, btn } from "@/lib/ui";

async function generate(fd: FormData) {
  "use server";
  const admin = await requireRole("ADMIN");
  try {
    const a = await generateImage({ provider: String(fd.get("provider")) as ImageProviderName, prompt: String(fd.get("prompt") ?? ""), purpose: String(fd.get("purpose") ?? ""), actorId: admin.id });
    await audit(admin.id, "image.generated", a.id, { provider: a.provider, model: a.model });
  } catch (e) { redirect(`/admin/images?error=${encodeURIComponent(e instanceof Error ? e.message : "Generation failed")}`); }
  revalidatePath("/admin/images"); redirect("/admin/images?ok=Generated.+Review+it+below+before+it+can+be+used.");
}
async function approveAll() {
  "use server";
  const admin = await requireRole("ADMIN");
  const r = await db.mediaAsset.updateMany({ where: { approval: "PENDING" }, data: { approval: "APPROVED", approvedById: admin.id } });
  await audit(admin.id, "image.bulk_approved", undefined, { count: r.count });
  revalidatePath("/admin/images"); revalidatePath("/");
}
async function decide(id: string, to: "APPROVED" | "REJECTED") {
  "use server";
  const admin = await requireRole("ADMIN");
  await db.mediaAsset.update({ where: { id }, data: { approval: to, approvedById: to === "APPROVED" ? admin.id : null } });
  await audit(admin.id, `image.${to.toLowerCase()}`, id);
  revalidatePath("/admin/images");
}

async function Content({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireRole("ADMIN");
  const sp = await searchParams;
  const providers = imageProvidersAvailable();
  const assets = await db.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 120 });
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl">Images</h1>
      <p className="mt-1 text-charcoal/70">AI-generated artwork is always reviewed before use. Never present generated people as Shri Janak Pandya or as a real person. Daily limit: {dailyCap()}.</p>
      <div className="mt-4"><Err msg={sp.error} /><Ok msg={sp.ok} /></div>
      {providers.length === 0 ? <p className="rounded-lg bg-sandstone/60 p-3">Image generation is disabled: no image provider is configured.</p> : (
        <form action={generate} className="space-y-3 rounded-2xl border border-sandstone bg-white p-4">
          <div><label htmlFor="provider" className="font-medium">Provider</label><select id="provider" name="provider" className={field}>{providers.map((p) => <option key={p}>{p}</option>)}</select></div>
          <div><label htmlFor="purpose" className="font-medium">Purpose</label><input id="purpose" name="purpose" placeholder="e.g. Homepage hero, Griha Pravesh category" className={field} /></div>
          <div><label htmlFor="prompt" className="font-medium">Prompt</label><textarea id="prompt" name="prompt" rows={3} className={field} /></div>
          <button className={btn}>Generate</button>
        </form>)}
      {assets.some((a) => a.approval === "PENDING") && (
        <form action={approveAll} className="mt-6 rounded-2xl border border-sandstone bg-white p-4">
          <p className="text-sm">Looked through all pending images below? This approves every pending image at once and publishes them on the site.</p>
          <button className="mt-2 rounded-full bg-forest px-5 py-2 font-semibold text-ivory">Approve all {assets.filter((a) => a.approval === "PENDING").length} pending</button>
        </form>)}
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">{assets.map((a) => (
        <li key={a.id} className="rounded-2xl border border-sandstone bg-white p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/media/${a.id}?w=800`} alt={a.purpose ?? "Generated image"} className="aspect-[3/2] w-full rounded-lg object-cover" />
          <p className="mt-2 text-sm"><b>{a.approval.toLowerCase()}</b> · {a.provider}/{a.model}{a.costUsd ? ` · $${a.costUsd}` : ""}</p>
          <p className="text-sm text-charcoal/70">{a.purpose}</p><p className="line-clamp-2 text-xs text-charcoal/60">{a.prompt}</p>
          <div className="mt-2 flex gap-2">
            <form action={decide.bind(null, a.id, "APPROVED")}><button className="rounded-full bg-forest px-4 py-1 text-ivory">Approve</button></form>
            <form action={decide.bind(null, a.id, "REJECTED")}><button className="rounded-full border border-maroon px-4 py-1 text-maroon">Reject</button></form>
          </div>
        </li>))}</ul>
      {assets.length === 0 && <p className="mt-6 text-charcoal/70">No images yet.</p>}
    </div>
  );
}
export default function P(props: PageProps<"/admin/images">) { return <Page><Content searchParams={props.searchParams} /></Page>; }
