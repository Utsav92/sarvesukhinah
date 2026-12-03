import { describe, it, expect } from "vitest";
import { base32Encode, base32Decode, hotp, totp, verifyTotp, generateSecret, newBackupCodes, otpauthUrl } from "../src/lib/security/totp";
import { encrypt, decrypt, sha256, safeEqual } from "../src/lib/security/crypto";
import { policyProblems, isBreached, MIN_LENGTH } from "../src/lib/security/passwords";
import { coarseIp } from "../src/lib/security/ratelimit";
import crypto from "node:crypto";

describe("TOTP (RFC 4226 / 6238 official test vectors)", () => {
  const key = Buffer.from("12345678901234567890"); // RFC 4226 appendix D
  it("HOTP matches the RFC 4226 vectors", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => hotp(key, c))).toEqual(["755224", "287082", "359152", "969429", "338314", "254676", "287922", "162583", "399871", "520489"]);
  });
  it("TOTP matches the RFC 6238 SHA-1 vectors (8 digits)", () => {
    const s = base32Encode(key);
    for (const [t, code] of [[59, "94287082"], [1111111109, "07081804"], [1111111111, "14050471"], [1234567890, "89005924"], [2000000000, "69279037"]] as const) expect(totp(s, t * 1000, 8)).toBe(code);
  });
  it("base32 round-trips", () => { const b = crypto.randomBytes(20); expect(base32Decode(base32Encode(b)).equals(b)).toBe(true); expect(() => base32Decode("!!!")).toThrow(); });
  it("accepts the current code and ±1 step of drift, rejects others", () => {
    const s = generateSecret(), now = 1_800_000_000_000;
    expect(verifyTotp(s, totp(s, now), now)).not.toBeNull();
    expect(verifyTotp(s, totp(s, now - 30_000), now)).not.toBeNull();
    expect(verifyTotp(s, totp(s, now + 30_000), now)).not.toBeNull();
    expect(verifyTotp(s, totp(s, now - 90_000), now)).toBeNull();
    for (const bad of ["", "12345", "1234567", "abcdef", "000000"]) if (bad !== totp(s, now)) expect(verifyTotp(s, bad, now)).toBeNull();
  });
  it("rejects replay of an already-used time step", () => {
    const s = generateSecret(), now = 1_800_000_000_000; const step = verifyTotp(s, totp(s, now), now)!;
    expect(verifyTotp(s, totp(s, now), now, step)).toBeNull();                       // same code again
    expect(verifyTotp(s, totp(s, now - 30_000), now, step)).toBeNull();              // an older code
    expect(verifyTotp(s, totp(s, now + 30_000), now, step)).not.toBeNull();          // a genuinely newer one
  });
  it("builds an otpauth URL and backup codes", () => {
    expect(otpauthUrl("a@b.in", "SarveSukhinah", "ABC")).toBe("otpauth://totp/SarveSukhinah:a%40b.in?secret=ABC&issuer=SarveSukhinah&algorithm=SHA1&digits=6&period=30");
    const codes = newBackupCodes(); expect(codes).toHaveLength(8); expect(new Set(codes).size).toBe(8); expect(codes[0]).toMatch(/^[0-9a-f]{5}-[0-9a-f]{5}$/);
  });
});

describe("encryption at rest", () => {
  it("round-trips, is randomised, and detects tampering", () => {
    const a = encrypt("JBSWY3DPEHPK3PXP"), b = encrypt("JBSWY3DPEHPK3PXP");
    expect(a).not.toBe(b); expect(decrypt(a)).toBe("JBSWY3DPEHPK3PXP"); expect(a).not.toContain("JBSWY3DP");
    const parts = a.split("."); parts[2] = Buffer.from("tampered").toString("base64url");
    expect(() => decrypt(parts.join("."))).toThrow();
  });
  it("hashes and compares in constant time", () => { expect(sha256("x")).toHaveLength(64); expect(safeEqual("abc", "abc")).toBe(true); expect(safeEqual("abc", "abd")).toBe(false); expect(safeEqual("abc", "ab")).toBe(false); });
});

describe("password policy", () => {
  it("accepts a strong password", () => expect(policyProblems("blue-River-lantern-42!", { email: "asha.rao@example.com", name: "Asha Rao" })).toEqual([]));
  it("rejects short, common, repeated, sequential and low-variety passwords", () => {
    expect(policyProblems("short1!")[0]).toMatch(new RegExp(`${MIN_LENGTH}`));
    for (const w of ["password123", "Password123", "qwertyuiop", "aaaaaaaaaaaa", "1234567890", "panditseva123", "abababababab"]) expect(policyProblems(w).length, w).toBeGreaterThan(0);
    expect(policyProblems("x".repeat(200)).join(" ")).toMatch(/at most/);
  });
  it("rejects passwords containing the user's own name or email", () => {
    expect(policyProblems("ashaRao-2026-xyz", { email: "asha@example.com", name: "Asha Rao" }).join(" ")).toMatch(/email name|your name/);
    expect(policyProblems("my-asha-rao-pass", { name: "Asha Rao" }).join(" ")).toMatch(/your name/);
  });
});

describe("breached-password check (k-anonymity)", () => {
  const sha1 = (p: string) => crypto.createHash("sha1").update(p).digest("hex").toUpperCase();
  it("sends only a 5-character hash prefix and recognises a breached password", async () => {
    const pw = "correct horse battery staple"; const h = sha1(pw); let url = "";
    const f = (async (u: string) => { url = u; return { ok: true, text: async () => `0018A45C4D1DEF81644B54AB7F969B88D65:1\n${h.slice(5)}:3730471\nFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF:0` }; }) as unknown as typeof fetch;
    expect(await isBreached(pw, f)).toBe(true);
    expect(url).toBe(`https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`); expect(url).not.toContain(h.slice(5)); expect(url).not.toContain("horse");
  });
  it("treats padded zero-count rows as not breached", async () => {
    const h = sha1("some-unique-password-7788"); const f = (async () => ({ ok: true, text: async () => `${h.slice(5)}:0\n` })) as unknown as typeof fetch;
    expect(await isBreached("some-unique-password-7788", f)).toBe(false);
  });
  it("fails open when the service is down, slow or errors", async () => {
    expect(await isBreached("x", (async () => { throw new Error("offline"); }) as unknown as typeof fetch)).toBe(false);
    expect(await isBreached("x", (async () => ({ ok: false, text: async () => "" })) as unknown as typeof fetch)).toBe(false);
  });
});

describe("security log IP minimisation", () => {
  it("truncates addresses", () => { expect(coarseIp("203.0.113.77")).toBe("203.0.113.0/24"); expect(coarseIp("2001:db8:85a3:8d3:1319:8a2e:370:7348")).toBe("2001:db8:85a3::/48"); });
});
