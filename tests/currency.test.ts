import { describe, it, expect } from "vitest";
import { convertMinor, formatMoney, formatMinor, refundMinor, moneyFor, countryCurrency, INR_MONEY } from "../src/lib/currency";
import { formatRange } from "../src/lib/price-format";

const usd = moneyFor("USD", { fxUsdPerInr: 1 / 85, fxGbpPerInr: 1 / 107 });
const gbp = moneyFor("GBP", { fxUsdPerInr: 1 / 85, fxGbpPerInr: 1 / 107 });

describe("currency conversion", () => {
  it("INR is unchanged", () => { expect(convertMinor(150_000, INR_MONEY)).toBe(150_000); expect(formatMoney(150_000, INR_MONEY)).toBe("₹1,500"); });
  it("converts the same INR price to dollars and pounds", () => {
    expect(convertMinor(8_500_00, usd)).toBe(30_000);   // ₹8,500 at ₹85/$ = $100, shown at 3x = $300.00
    expect(formatMoney(8_500_00, usd)).toBe("$300.00");
    expect(formatMoney(10_700_00, gbp)).toBe("£300.00");
    expect(formatMoney(1_500_00, usd)).toBe("$52.94");
  });
  it("formats thousands and never rounds a price to zero", () => {
    expect(formatMinor(123_456, "USD")).toBe("$1,234.56");
    expect(convertMinor(1, usd)).toBe(1);
  });
  it("rejects a missing exchange rate", () => { expect(() => convertMinor(100_00, { currency: "USD", rate: 0 })).toThrow(); });
  it("maps a city's country to its charge currency", () => { expect([countryCurrency("US"), countryCurrency("GB"), countryCurrency("IN")]).toEqual(["USD", "GBP", "INR"]); });
  it("shows ranges in the display currency", () => {
    expect(formatRange({ minPaise: 150_000, maxPaise: 400_000, openEnded: false, unit: null }, usd)).toBe("$52.94–$141.18");
    expect(formatRange({ minPaise: 150_000, maxPaise: 400_000, openEnded: false, unit: null })).toBe("₹1,500–₹4,000");
  });
  it("refunds in the charge currency, exact on full refund", () => {
    const p = { amountPaise: 8_500_00, chargeMinor: 10_000 };
    expect(refundMinor(p, 8_500_00)).toBe(10_000);
    expect(refundMinor(p, 4_250_00)).toBe(5_000);
    expect(refundMinor({ amountPaise: 100_00, chargeMinor: null }, 50_00)).toBe(50_00);
  });
});
