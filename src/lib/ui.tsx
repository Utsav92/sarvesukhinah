import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";

/** A message that is safe to show the person who submitted a form. */
export class FormError extends Error {}

export const IST = "Asia/Kolkata";
export const fmtDate = (d: Date) => d.toLocaleString("en-IN", { timeZone: IST, dateStyle: "medium", timeStyle: "short" });
/** "1500" or "1,500.50" -> paise; throws on junk. */
export function toPaise(v: FormDataEntryValue | null): number {
  const s = String(v ?? "").replace(/,/g, "").trim();
  if (s === "") return 0;
  if (!/^\d+(\.\d{1,2})?$/.test(s)) throw new FormError("Enter amounts in rupees, e.g. 1500 or 1500.50");
  return Math.round(parseFloat(s) * 100);
}
export const Page = ({ children }: { children: ReactNode }) => <Suspense fallback={<p className="p-10" role="status">Loading…</p>}>{children}</Suspense>;
export const Err = ({ msg }: { msg?: string }) => (msg ? <p role="alert" className="mb-4 rounded-lg bg-maroon/10 p-3 text-maroon">{msg}</p> : null);
export const Ok = ({ msg }: { msg?: string }) => (msg ? <p role="status" className="mb-4 rounded-lg bg-forest/10 p-3 text-forest">{msg}</p> : null);
export const field = "mt-1 w-full rounded-lg border border-sandstone bg-white px-3 py-2";
export const btn = "rounded-full bg-maroon px-5 py-2 font-semibold text-ivory hover:bg-maroon/90";

/** Run a server action body; on FormError bounce back with a message. */
export async function guarded(back: string, fn: () => Promise<string | void>) {
  let ok: string | void;
  try { ok = await fn(); } catch (e) {
    if (e instanceof FormError) redirect(`${back}${back.includes("?") ? "&" : "?"}error=${encodeURIComponent(e.message)}`);
    throw e;
  }
  if (ok && (ok.startsWith("/") || ok.startsWith("https://"))) redirect(ok); // action chose a destination
  redirect(ok ? `${back}${back.includes("?") ? "&" : "?"}ok=${encodeURIComponent(ok)}` : back);
}
