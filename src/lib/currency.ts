// Prices are defined in INR (paise). Visitors in the United States / United Kingdom see them in USD / GBP, at
// OVERSEAS_MULTIPLIER times the Indian price, converted at an admin-set rate (CompanySettings.fxUsdPerInr / fxGbpPerInr).
export const OVERSEAS_MULTIPLIER = 3;
export type Region = "IN" | "US" | "GB";
export type Currency = "INR" | "USD" | "GBP";
export const REGIONS: { code: Region; label: string; currency: Currency; flag: string }[] = [
  { code: "IN", label: "India", currency: "INR", flag: "🇮🇳" },
  { code: "US", label: "United States", currency: "USD", flag: "🇺🇸" },
  { code: "GB", label: "United Kingdom", currency: "GBP", flag: "🇬🇧" },
];
export const isRegion = (v: unknown): v is Region => v === "IN" || v === "US" || v === "GB";
export const regionCurrency = (r: Region): Currency => REGIONS.find((x) => x.code === r)!.currency;
export const countryCurrency = (country: string): Currency => country === "US" ? "USD" : country === "GB" ? "GBP" : "INR";

/** Serializable money config passed to components: the display currency and the units of it shown per 1 INR of the Indian price. */
export type Money = { currency: Currency; rate: number };
export const INR_MONEY: Money = { currency: "INR", rate: 1 };
export const moneyFor = (currency: Currency, rates: { fxUsdPerInr: number; fxGbpPerInr: number }): Money =>
  currency === "USD" ? { currency, rate: rates.fxUsdPerInr * OVERSEAS_MULTIPLIER } : currency === "GBP" ? { currency, rate: rates.fxGbpPerInr * OVERSEAS_MULTIPLIER } : INR_MONEY;

/** INR paise -> minor units (cents/pence) of the currency. INR returns the paise unchanged. Never below 1 minor unit. */
export function convertMinor(paise: number, m: Money): number {
  if (m.currency === "INR") return paise;
  if (!(m.rate > 0)) throw new Error("Exchange rate is not configured");
  return Math.max(1, Math.round((paise / 100) * m.rate * 100));
}
const SYMBOL: Record<Currency, string> = { INR: "₹", USD: "$", GBP: "£" };
/** Format an INR amount (paise) in the display currency. $ and £ show two decimals ("$17.70", "£13.95"). */
export function formatMoney(paise: number, m: Money): string {
  if (m.currency === "INR") return "₹" + (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0 });
  return formatMinor(convertMinor(paise, m), m.currency);
}
export function formatMinor(minor: number, currency: Currency): string {
  if (currency === "INR") return "₹" + (minor / 100).toLocaleString("en-IN", { minimumFractionDigits: minor % 100 ? 2 : 0 });
  return SYMBOL[currency] + (minor / 100).toLocaleString(currency === "GBP" ? "en-GB" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
/** Gateway-side refund amount for a partial INR refund of a payment charged in another currency (proportional, exact on full). */
export function refundMinor(p: { amountPaise: number; chargeMinor: number | null }, refundPaise: number): number {
  if (p.chargeMinor == null) return refundPaise;
  return refundPaise >= p.amountPaise ? p.chargeMinor : Math.floor((p.chargeMinor * refundPaise) / p.amountPaise);
}
