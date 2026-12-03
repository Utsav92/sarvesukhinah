import { db } from "@/lib/db";
import { unsubValid } from "@/lib/festivals";
import { Page, btn } from "@/lib/ui";
export const metadata = { title: "Festival invitations", robots: { index: false } };

async function setPref(userId: string, token: string, optOut: boolean) {
  "use server";
  if (!unsubValid(userId, token)) return;
  await db.user.update({ where: { id: userId }, data: { marketingOptOut: optOut } });
}
async function Content({ searchParams }: { searchParams: Promise<{ u?: string; t?: string }> }) {
  const sp = await searchParams;
  const u = sp.u && sp.t && unsubValid(sp.u, sp.t) ? await db.user.findUnique({ where: { id: sp.u }, select: { id: true, marketingOptOut: true } }) : null;
  if (!u) return <div className="mx-auto max-w-md px-4 py-12"><h1 className="text-3xl">Link not valid</h1><p className="mt-3 text-charcoal/80">This link is invalid or has changed. You can turn festival invitations off from Account after signing in.</p></div>;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="text-3xl">{u.marketingOptOut ? "You’re unsubscribed" : "Festival invitations"}</h1>
      <p className="mt-3 text-charcoal/80">{u.marketingOptOut ? "You won’t get festival invitations any more. You’ll still receive messages about your own bookings and account." : "We occasionally invite you to book a puja before a festival or auspicious day."}</p>
      <form action={setPref.bind(null, u.id, sp.t!, !u.marketingOptOut)} className="mt-6"><button className={btn}>{u.marketingOptOut ? "Turn invitations back on" : "Unsubscribe"}</button></form>
    </div>
  );
}
export default function P(props: PageProps<"/unsubscribe">) { return <Page><Content searchParams={props.searchParams} /></Page>; }
