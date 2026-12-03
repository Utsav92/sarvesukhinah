import { Suspense } from "react";
import RegisterForm from "./form";
import { safeNext } from "@/lib/next-url";
import { googleEnabled } from "@/lib/security/policy";
export const metadata = { title: "Create account" };

async function Content({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  return <RegisterForm next={safeNext(sp.next)} google={googleEnabled()} />;
}
export default function Page(props: PageProps<"/register">) {
  return <Suspense fallback={<p className="p-10" role="status">Loading…</p>}><Content searchParams={props.searchParams} /></Suspense>;
}
