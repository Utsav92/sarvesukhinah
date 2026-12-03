import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { settingsSchema } from "@/lib/settings";
import { Page, Err, Ok, field, btn } from "@/lib/ui";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

async function save(fd: FormData) {
  "use server";
  const admin = await requireRole("ADMIN");
  const parsed = settingsSchema.safeParse({
    registeredAddress: String(fd.get("registeredAddress") ?? ""), cin: String(fd.get("cin") ?? ""), gstin: String(fd.get("gstin") ?? ""), supportEmail: String(fd.get("supportEmail") ?? ""), grievanceOfficer: String(fd.get("grievanceOfficer") ?? ""),
    detailsConfirmed: fd.get("detailsConfirmed") === "on",
  });
  if (!parsed.success) redirect(`/admin/settings?error=${encodeURIComponent(parsed.error.issues.map((i) => i.message).join(" · "))}`);
  const d = parsed.data;
  const before = await db.companySettings.findUnique({ where: { id: 1 } });
  const data = { ...d, registeredAddress: d.registeredAddress || null, cin: d.cin || null, gstin: d.gstin || null, supportEmail: d.supportEmail || null, grievanceOfficer: d.grievanceOfficer || null };
  await db.companySettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } });
  await audit(admin.id, "settings.updated", "company", { before: JSON.parse(JSON.stringify(before)), after: JSON.parse(JSON.stringify(data)) });
  revalidatePath("/admin/settings");
  redirect("/admin/settings?ok=Settings+saved.");
}

async function Content({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireRole("ADMIN");
  const sp = await searchParams;
  const s = await db.companySettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  const row = (id: string, label: string, def: string | number, hint?: string, type = "text") => (
    <div><label htmlFor={id} className="font-medium">{label}</label><input id={id} name={id} type={type} step={type === "number" ? "any" : undefined} defaultValue={def} className={field} />{hint && <p className="text-sm text-charcoal/70">{hint}</p>}</div>);
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl">Company details</h1>
      <div className="mt-4"><Err msg={sp.error} /><Ok msg={sp.ok} /></div>
      <form action={save} className="space-y-4">
        <h2 className="text-xl">Shown in the site footer once confirmed</h2>
        <p className="text-sm text-charcoal/70">Legal entity: {s.legalName}. Only enter details you have verified; nothing is shown publicly until you tick “confirmed”.</p>
        <div><label htmlFor="registeredAddress" className="font-medium">Registered office address</label><textarea id="registeredAddress" name="registeredAddress" rows={2} defaultValue={s.registeredAddress ?? ""} className={field} /></div>
        {row("cin", "CIN", s.cin ?? "")}{row("gstin", "GSTIN", s.gstin ?? "")}{row("supportEmail", "Support email", s.supportEmail ?? "", undefined, "email")}{row("grievanceOfficer", "Grievance officer (name and contact)", s.grievanceOfficer ?? "")}
        <label className="block"><input type="checkbox" name="detailsConfirmed" defaultChecked={s.detailsConfirmed} /> I confirm these details are accurate and may be published</label>
        <button className={btn}>Save settings</button>
      </form>
    </div>
  );
}
export default function P(props: PageProps<"/admin/settings">) { return <Page><Content searchParams={props.searchParams} /></Page>; }
