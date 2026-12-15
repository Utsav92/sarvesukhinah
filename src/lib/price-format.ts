import { formatMoney, INR_MONEY, type Money } from "@/lib/currency";

export type EstimateRow = { component: string; variant: string; minPaise: number | null; maxPaise: number | null; openEnded: boolean; unit: string | null; note: string | null };

/** "₹1,500–₹4,000", "₹1,00,000–₹5,00,000+", "₹1,100–₹3,100 per session". null when there is no numeric range. */
export function formatRange(e: Pick<EstimateRow, "minPaise" | "maxPaise" | "openEnded" | "unit">, m: Money = INR_MONEY): string | null {
  const rupees = (p: number) => formatMoney(p, m);
  if (e.minPaise == null || e.maxPaise == null) return null;
  const core = e.minPaise === e.maxPaise ? rupees(e.minPaise) : `${rupees(e.minPaise)}–${rupees(e.maxPaise)}`;
  return `${core}${e.openEnded ? "+" : ""}${e.unit ? ` ${e.unit}` : ""}`;
}

export function splitEstimates(rows: EstimateRow[]) {
  const fee = rows.filter((r) => r.component === "PANDIT_FEE" && r.minPaise != null).sort((a, b) => a.variant.localeCompare(b.variant));
  const samagri = rows.find((r) => r.component === "SAMAGRI" && r.minPaise != null) ?? null;
  const notes = Array.from(new Set(rows.map((r) => r.note).filter((n): n is string => !!n && !n.startsWith("Illustrative budgeting"))));
  return { fee, samagri, notes, any: fee.length > 0 || !!samagri };
}
