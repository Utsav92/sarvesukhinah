import { describe, it, expect } from "vitest";
import { normalizePhone, registerSchema } from "../src/lib/validation";

describe("mobile numbers", () => {
  it("normalises Indian and international numbers", () => {
    expect(normalizePhone("98765 43210")).toBe("+919876543210");
    expect(normalizePhone("098765-43210")).toBe("+919876543210");
    expect(normalizePhone("+91 (98765) 43210")).toBe("+919876543210");
    expect(normalizePhone("+1 555 010 0199")).toBe("+15550100199");
    expect(normalizePhone("+44 7700 900123")).toBe("+447700900123");
  });
  it("rejects junk", () => { for (const bad of ["", "12345", "abcdefghij", "+0123456789", "5876543210"]) expect(normalizePhone(bad), bad).toBeNull(); });
  const base = { name: "Test Person", email: "a@b.co", password: "correct-horse-battery-1" };
  it("a customer's phone is optional but must be valid when given", () => {
    expect(registerSchema.safeParse(base).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, phone: "x" }).success).toBe(false);
    const ok = registerSchema.safeParse({ ...base, phone: "9876543210" });
    expect(ok.success && ok.data.phone).toBe("+919876543210");
  });
});
