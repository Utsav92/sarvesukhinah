import Form from "next/form";
import { Kinetic } from "@/components/kinetic";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import type { Metadata } from "next";
import { RecommendedRail } from "@/components/recommend";
import { HomeBillboard } from "@/components/billboard";
import { deityImages } from "@/components/intro";
import { istDay, addDays, dayInfo } from "@/lib/panchang";
import { upcomingDays } from "@/lib/recommend";
export const metadata: Metadata = { title: "Auspicious days & puja suggestions", description: "Ceremonies suggested for the day, the lunar month and the moon's phase, with the reason for each." };

async function Content({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  await connection(); // "today" is per-request
  const sp = await searchParams;
  const today = istDay(new Date());
  const day = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) && !Number.isNaN(Date.parse(sp.date)) ? sp.date : today;
  const upcoming = upcomingDays(day, 30), info = dayInfo(day);
  const slides = (await deityImages()).slice(0, 8);
  return (
    <div className="cinema min-h-screen">
      <HomeBillboard slides={slides} />
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-14 sm:px-6 sm:pt-20">
        <p className="eyebrow">Calendar</p>
        <h1 className="display mt-3 !text-[clamp(2.2rem,5vw,4.2rem)]"><Kinetic text="Pujas for the day" /></h1>
        <p className="lead mt-4 max-w-3xl">Suggestions from the moon’s phase (tithi), the lunar month, the weekday and our festival calendar, each with the reason. They are traditional associations to help you plan; customs vary by region and family, and no puja is promised to bring any particular result. Confirm timings with Shri Janak Pandya.</p>
        <Form action="/recommendations" className="glass mt-8 flex max-w-xl items-center gap-2 !rounded-full p-2 pl-6"><label htmlFor="d" className="sr-only">Date</label>
          <input id="d" name="date" type="date" defaultValue={day} className="min-w-0 flex-1 bg-transparent py-2 text-ivory [color-scheme:dark] focus:outline-none" />
          <button className="btn btn-saffron !py-2.5">Show</button></Form>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6" aria-labelledby="rec"><h2 id="rec" className="mb-4 font-serif text-2xl text-ivory">{day === today ? "Suggested for today" : "Suggested for this date"}</h2>
        <Suspense fallback={<p className="text-ivory/60" role="status">Loading…</p>}><RecommendedRail day={day} limit={8} showLink={false} /></Suspense></section>
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6" aria-labelledby="up"><h2 id="up" className="font-serif text-2xl text-ivory">Key days in the next 30 days</h2>
        <p className="mt-1 text-sm text-ivory/60">Computed from the positions of the Sun and Moon (approximate: a day is labelled by the tithi at 6:00 am India time). Today is {info.weekday}, {info.paksha} paksha {info.tithiName}.</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map((u) => <li key={u.day} className="glass p-4"><Link href={`/recommendations?date=${u.day}`} className="block"><p className="font-medium text-ivory">{new Date(`${u.day}T12:00:00+05:30`).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", weekday: "long", day: "numeric", month: "long" })}</p><p className="text-[#f3c77a]">{u.labels.join(" · ")}</p><p className="text-sm text-ivory/60">{u.info.paksha} paksha {u.info.tithiName} · {u.info.lunarMonth}</p></Link></li>)}</ul>
        {upcoming.length === 0 && <p className="mt-4 text-ivory/60">No key days in this window.</p>}
        <p className="mt-6 text-xs text-ivory/50">Window starts {day} and runs to {addDays(day, 29)}.</p>
      </section>
    </div>
  );
}
export default function P(props: PageProps<"/recommendations">) { return <Suspense fallback={<div className="cinema min-h-[70vh] px-4 py-24 text-center text-ivory/70" role="status">Loading…</div>}><Content searchParams={props.searchParams} /></Suspense>; }
