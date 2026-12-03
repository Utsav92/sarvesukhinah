import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { fmtFestivalDate, dueFestivals } from "@/lib/festivals";
import { Page, Err, Ok, field, btn, guarded, FormError } from "@/lib/ui";

async function save(id: string, fd: FormData) {
  "use server";
  const admin = await requireRole("ADMIN");
  await guarded("/admin/festivals", async () => {
    const d = String(fd.get("date") ?? "");
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new FormError("Enter the date as a calendar date.");
    const slugs = String(fd.get("services") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const found = slugs.length ? await db.service.findMany({ where: { slug: { in: slugs }, status: "PUBLISHED" }, select: { slug: true } }) : [];
    const bad = slugs.filter((s) => !found.some((f) => f.slug === s));
    if (bad.length) throw new FormError(`Unknown ceremony slug(s): ${bad.join(", ")}.`);
    const confirmed = fd.get("confirmed") === "on";
    if (confirmed && !d) throw new FormError("Enter the date before confirming it.");
    const days = Number(fd.get("daysBefore") ?? 10);
    if (!Number.isInteger(days) || days < 1 || days > 45) throw new FormError("Send between 1 and 45 days ahead.");
    await db.festival.update({ where: { id }, data: { date: d ? new Date(`${d}T00:00:00Z`) : null, confirmed, active: fd.get("active") === "on", blurb: String(fd.get("blurb") ?? "").slice(0, 400), serviceSlugs: slugs, daysBefore: days } });
    await audit(admin.id, "festival.saved", id, { date: d || null, confirmed });
    revalidatePath("/admin/festivals");
    return "Saved.";
  });
}
async function Content({ searchParams }: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  await requireRole("ADMIN");
  const sp = await searchParams;
  const [list, counts, due, audience] = await Promise.all([db.festival.findMany({ orderBy: [{ date: "asc" }, { name: "asc" }] }), db.marketingInvite.groupBy({ by: ["festivalId"], _count: true }), dueFestivals(), db.user.count({ where: { role: "CUSTOMER", deletedAt: null, emailVerified: { not: null }, marketingOptOut: false } })]);
  const sent = new Map(counts.map((c) => [c.festivalId, c._count])), dueIds = new Set(due.map((d) => d.id));
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl">Festival invitations</h1>
      <p className="mt-2 rounded-lg bg-sandstone/60 p-3 text-sm">Dates not yet ticked <b>Confirmed</b> are <b>proposals</b> from the site’s calendar engine (see docs/FESTIVAL_DATES_PROPOSED.md). They can be a day off, so check each against an official panchang, correct it if needed, then tick Confirmed. Nothing is emailed for an unconfirmed date.</p>
      <p className="mt-1 text-charcoal/70">Before each festival or auspicious day, registered customers who have confirmed their email (and haven’t unsubscribed) get an email inviting them to arrange a puja. <b>{audience}</b> customers would receive it today. Festival dates change every year: enter each date from a panchang and tick <b>Date confirmed</b>. Only confirmed dates are ever sent, automatically by the daily job starting “days ahead” before the day, once per customer.</p>
      <div className="mt-4"><Err msg={sp.error} /><Ok msg={sp.ok} /></div>
      <ul className="mt-4 space-y-4">{list.map((f) => (
        <li key={f.id} className="glass-light p-5">
          <form action={save.bind(null, f.id)} className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl">{f.name} <span className="text-sm font-normal text-charcoal/60">{f.kind === "AUSPICIOUS" ? "auspicious day" : "festival"}</span></h2>
              <span className="text-sm">{f.confirmed && f.date ? `${fmtFestivalDate(f.date)}` : "date not set"} · {sent.get(f.id) ?? 0} sent{dueIds.has(f.id) ? " · invitation window open" : ""}</span></div>
            <div><label className="text-sm font-medium" htmlFor={`d${f.id}`}>Date</label><input id={`d${f.id}`} name="date" type="date" defaultValue={f.date ? f.date.toISOString().slice(0, 10) : ""} className={field + " !mt-1"} /></div>
            <div><label className="text-sm font-medium" htmlFor={`n${f.id}`}>Days ahead to invite</label><input id={`n${f.id}`} name="daysBefore" type="number" min={1} max={45} defaultValue={f.daysBefore} className={field + " !mt-1"} /></div>
            <div className="sm:col-span-2"><label className="text-sm font-medium" htmlFor={`b${f.id}`}>Message line</label><input id={`b${f.id}`} name="blurb" maxLength={400} defaultValue={f.blurb} className={field + " !mt-1"} /></div>
            <div className="sm:col-span-2"><label className="text-sm font-medium" htmlFor={`s${f.id}`}>Suggested ceremonies (comma-separated slugs, e.g. lakshmi-puja, ganesh-puja)</label><input id={`s${f.id}`} name="services" defaultValue={f.serviceSlugs.join(", ")} className={field + " !mt-1"} /></div>
            <div className="sm:col-span-2 flex flex-wrap items-center gap-5"><label><input type="checkbox" name="confirmed" defaultChecked={f.confirmed} /> Date confirmed from a panchang</label><label><input type="checkbox" name="active" defaultChecked={f.active} /> Active</label><button className={btn}>Save</button></div>
          </form>
        </li>))}</ul>
    </div>
  );
}
export default function P(props: PageProps<"/admin/festivals">) { return <Page><Content searchParams={props.searchParams} /></Page>; }
