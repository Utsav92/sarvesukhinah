import { cookies, headers } from "next/headers";
import { db } from "@/lib/db";
import { isRegion, moneyFor, regionCurrency, type Money, type Region } from "@/lib/currency";

export const REGION_COOKIE = "ps_region";

/** The visitor's region: their explicit choice, else a country hint from the hosting edge (if any), else India. */
export async function getRegion(): Promise<Region> {
  const c = (await cookies()).get(REGION_COOKIE)?.value;
  if (isRegion(c)) return c;
  const h = await headers();
  const geo = (h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? "").toUpperCase();
  return geo === "US" ? "US" : geo === "GB" || geo === "UK" ? "GB" : "IN";
}
export async function fxRates() {
  // findUnique (not upsert): an upsert opens a transaction, which uses crypto.randomUUID during prerender.
  const s = await db.companySettings.findUnique({ where: { id: 1 }, select: { fxUsdPerInr: true, fxGbpPerInr: true } });
  return s ?? { fxUsdPerInr: 0.0118, fxGbpPerInr: 0.0093 };
}
/** Display currency + rate for this request. Call inside a Suspense boundary (reads cookies and the database). */
export async function getMoney(): Promise<Money & { region: Region }> {
  const region = await getRegion();
  return { region, ...moneyFor(regionCurrency(region), await fxRates()) };
}
