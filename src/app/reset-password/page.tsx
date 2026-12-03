import { Suspense } from "react";
import ResetForm from "./form";

async function Content({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) return <div className="mx-auto max-w-md px-4 py-12"><h1 className="text-3xl">Reset link needed</h1><p className="mt-3">Open the link from your email, or <a className="underline" href="/forgot-password">request a new one</a>.</p></div>;
  return <ResetForm token={token} />;
}
export const metadata = { title: "Choose a new password", robots: { index: false } };
export default function Page(props: PageProps<"/reset-password">) { return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content searchParams={props.searchParams} /></Suspense>; }
