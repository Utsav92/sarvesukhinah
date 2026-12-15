// All money is integer paise. Platform fee / tax rates come from admin-editable CompanySettings (basis points).
export type QuoteInput = { feePaise: number; samagriPaise: number; travelPaise: number; extraPriestPaise: number; accommodationPaise: number; discountPaise: number };
export type QuoteBreakdown = QuoteInput & { subtotalPaise: number; platformFeePaise: number; taxPaise: number; totalPaise: number };

const nonNeg = (n: number) => Number.isInteger(n) && n >= 0;

export function computeQuote(i: QuoteInput, platformFeeBps: number, taxBps: number): QuoteBreakdown {
  for (const [k, v] of Object.entries(i)) if (!nonNeg(v)) throw new Error(`Invalid amount: ${k}`);
  if (i.feePaise <= 0) throw new Error("Pandit fee must be greater than zero");
  const subtotalPaise = i.feePaise + i.samagriPaise + i.travelPaise + i.extraPriestPaise + i.accommodationPaise;
  if (i.discountPaise > subtotalPaise) throw new Error("Discount cannot exceed the subtotal");
  const net = subtotalPaise - i.discountPaise;
  const platformFeePaise = Math.round((net * platformFeeBps) / 10_000);
  const taxPaise = Math.round(((net + platformFeePaise) * taxBps) / 10_000);
  return { ...i, subtotalPaise, platformFeePaise, taxPaise, totalPaise: net + platformFeePaise + taxPaise };
}
export const rupees = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0 });
