import { describe, it, expect, beforeEach } from "vitest";
import { registerSchema } from "../src/lib/validation";
import { rateLimit, _resetRateLimit } from "../src/lib/rate-limit";
import { savePrivate } from "../src/lib/storage";

describe("registration validation", () => {
  const ok = { name: "Asha Rao", email: " ASHA@Example.com ", password: "longenough1!" };
  it("normalises email", () => expect(registerSchema.parse(ok).email).toBe("asha@example.com"));
  it("rejects short passwords", () => expect(registerSchema.safeParse({ ...ok, password: "short" }).success).toBe(false));
  it("cannot choose a role at sign-up", () => expect(registerSchema.parse({ ...ok, accountType: "ADMIN" })).not.toHaveProperty("accountType"));
});

describe("rate limiter", () => {
  beforeEach(_resetRateLimit);
  it("blocks after max within window, resets after", () => {
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, 0)).toBe(true);
    expect(rateLimit("k", 3, 1000, 10)).toBe(false);
    expect(rateLimit("k", 3, 1000, 2000)).toBe(true);
  });
});

describe("document upload sniffing", () => {
  it("rejects a file that lies about its type", async () => {
    const fake = new File([new TextEncoder().encode("<script>alert(1)</script>")], "id.pdf", { type: "application/pdf" });
    await expect(savePrivate("u", fake)).rejects.toThrow(/Only PDF/);
  });
  it("rejects oversize files", async () => {
    const big = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "x.pdf");
    await expect(savePrivate("u", big)).rejects.toThrow(/5 MB/);
  });
});

import { safeNext } from "../src/lib/next-url";
describe("safeNext (post-login redirect)", () => {
  it("accepts same-site relative paths", () => { expect(safeNext("/book/griha-pravesh")).toBe("/book/griha-pravesh"); expect(safeNext("/book/x?city=1")).toBe("/book/x?city=1"); });
  it("rejects absolute, protocol-relative, backslash and non-string values", () => {
    for (const v of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", undefined, 5, null, "/" + "a".repeat(400)]) expect(safeNext(v)).toBe("/account");
  });
});
