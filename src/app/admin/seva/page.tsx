import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { Page } from "@/lib/ui";

async function toggle(causeId: string) {
  "use server";
  const admin = await requireRole("ADMIN");
  const c = await db.sevaCause.findUniqueOrThrow({ where: { id: causeId } });
  await db.sevaCause.update({ where: { id: causeId }, data: { active: !c.active } });
  await audit(admin.id, "seva.cause_toggled", causeId, { active: !c.active });
  revalidatePath("/admin/seva");
}

async function Content() {
  await requireRole("ADMIN");
  const causes = await db.sevaCause.findMany({ orderBy: { sort: "asc" } });
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl">Seva causes</h1>
      <p className="mt-1 text-charcoal/70">The causes shown on the public Seva page. Online contributions are switched off; visitors are asked to contact you.</p>
      <ul className="mt-6 divide-y divide-sandstone">{causes.map((c) => (
        <li key={c.id} className="flex items-center justify-between py-3"><span>{c.title}{!c.active && <span className="ml-2 rounded bg-sandstone px-2 text-xs">hidden</span>}</span>
          <form action={toggle.bind(null, c.id)}><button className="rounded-full border border-maroon px-4 py-1 text-sm text-maroon">{c.active ? "Hide" : "Show"}</button></form></li>))}</ul>
    </div>
  );
}
export default function P() { return <Page><Content /></Page>; }
