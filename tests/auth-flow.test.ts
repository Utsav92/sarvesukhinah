import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import bcrypt from "bcryptjs";
import { db } from "../src/lib/db";
import { verifyLogin, createLoginTicket, consumeLoginTicket, lockDuration, MAX_FAILS } from "../src/lib/auth-flow";
import { createToken, consumeToken } from "../src/lib/security/tokens";
import { hit } from "../src/lib/security/ratelimit";
import { encrypt, sha256 } from "../src/lib/security/crypto";
import { generateSecret, totp, newBackupCodes } from "../src/lib/security/totp";

const tag = `af-${Date.now()}`;
const users: string[] = [];
const PW = "blue-River-lantern-42!";
const email = (n: string) => `${tag}-${n}@example.test`;
let n = 0;
const mk = async (extra: object = {}) => { const e = email(`u${n++}`); const u = await db.user.create({ data: { email: e, name: "Test User", role: "CUSTOMER", emailVerified: new Date(), passwordHash: await bcrypt.hash(PW, 4), ...extra } }); users.push(u.id); return { ...u, email: e }; };
const ip = () => `198.51.100.${(n++ % 250) + 1}`; // distinct per call so the per-IP limiter never interferes
const login = (e: string, password: string, code?: string, address = ip()) => verifyLogin({ email: e, password, code, ip: address });

beforeAll(() => { process.env.LOGIN_IP_LIMIT = "100000"; });
beforeEach(async () => { await db.rateLimitBucket.deleteMany({ where: { key: { startsWith: "login:" } } }); });
afterAll(async () => {
  await db.rateLimitBucket.deleteMany({});
  await db.auditLog.deleteMany({ where: { OR: [{ actorId: { in: users } }, { target: { in: users } }] } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
}, 30_000);

describe("password login", () => {
  it("accepts the right password, normalising email case and space", async () => {
    const u = await mk();
    expect(await login(` ${u.email.toUpperCase()} `, PW)).toEqual({ status: "ok", userId: u.id });
  });
  it("wrong password and unknown email give the identical response (no account enumeration)", async () => {
    const u = await mk();
    expect(await login(u.email, "wrong-password-1")).toEqual({ status: "invalid" });
    expect(await login(email("nobody"), "wrong-password-1")).toEqual({ status: "invalid" });
  });
  it("still does the expensive hash check for unknown emails (timing doesn't reveal who has an account)", async () => {
    const t = Date.now(); await login(email("ghost"), "x-y-z-1234567"); const unknownMs = Date.now() - t;
    expect(unknownMs).toBeGreaterThan(40); // a real bcrypt compare at cost 12, not an instant return
  });
  it("accounts without a password (Google-only) or soft-deleted cannot log in with one", async () => {
    const g = await mk({ passwordHash: null }); expect(await login(g.email, PW)).toEqual({ status: "invalid" });
    const d = await mk({ deletedAt: new Date() }); expect(await login(d.email, PW)).toEqual({ status: "invalid" });
  });
});

describe("lockout", () => {
  it(`locks after ${MAX_FAILS} wrong passwords, and the correct password is then refused (indistinguishably)`, async () => {
    const u = await mk();
    for (let i = 0; i < MAX_FAILS; i++) expect(await login(u.email, "nope-nope-123")).toEqual({ status: "invalid" });
    const after = await db.user.findUniqueOrThrow({ where: { id: u.id } });
    expect(after.failedLogins).toBe(MAX_FAILS); expect(after.lockedUntil!.getTime()).toBeGreaterThan(Date.now() + 14 * 60_000);
    expect(await login(u.email, PW)).toEqual({ status: "invalid" });                                   // correct password, still locked
    expect(await db.auditLog.count({ where: { target: u.id, action: "auth.locked" } })).toBe(1);
  });
  it("unlocks when the lock expires, and a success resets the counter", async () => {
    const u = await mk({ failedLogins: 6, lockedUntil: new Date(Date.now() - 1000) });
    expect(await login(u.email, PW)).toMatchObject({ status: "ok" });
    const a = await db.user.findUniqueOrThrow({ where: { id: u.id } }); expect(a.failedLogins).toBe(0); expect(a.lockedUntil).toBeNull();
  });
  it("backs off exponentially, capped at 24 hours", () => {
    expect([5, 6, 7].map((f) => lockDuration(f) / 60_000)).toEqual([15, 30, 60]);
    expect(lockDuration(40)).toBe(24 * 3_600_000);
  });
  it("a locked account can't be unlocked by trying again", async () => {
    const u = await mk({ failedLogins: 5, lockedUntil: new Date(Date.now() + 3_600_000) });
    for (let i = 0; i < 3; i++) await login(u.email, "still-wrong-1");
    expect((await db.user.findUniqueOrThrow({ where: { id: u.id } })).lockedUntil!.getTime()).toBeGreaterThan(Date.now());
  });
});

describe("rate limiting (shared, database-backed)", () => {
  it("throttles an account after 12 attempts in a window, even with the correct password", async () => {
    const u = await mk();
    for (let i = 0; i < 12; i++) await login(u.email, "wrong-wrong-1");
    expect(await login(u.email, PW)).toEqual({ status: "throttled" });
  });
  it("is atomic: 25 simultaneous hits on a limit of 5 allow exactly 5", async () => {
    const key = `test:${tag}:atomic`;
    const r = await Promise.all(Array.from({ length: 25 }, () => hit(key, 5, 60_000)));
    expect(r.filter((x) => x.allowed)).toHaveLength(5);
    await db.rateLimitBucket.delete({ where: { key } });
  });
  it("resets after the window", async () => {
    const key = `test:${tag}:window`; await hit(key, 1, 60_000); expect((await hit(key, 1, 60_000)).allowed).toBe(false);
    await db.rateLimitBucket.update({ where: { key }, data: { resetAt: new Date(Date.now() - 1000) } });
    expect((await hit(key, 1, 60_000)).allowed).toBe(true); await db.rateLimitBucket.delete({ where: { key } });
  });
  it("throttles per IP independently of the account", async () => {
    process.env.LOGIN_IP_LIMIT = "3"; const a = await mk(), b = await mk(), shared = "203.0.113.9";
    try { for (let i = 0; i < 3; i++) await login(a.email, "wrong-wrong-1", undefined, shared); expect(await login(b.email, PW, undefined, shared)).toEqual({ status: "throttled" }); }
    finally { process.env.LOGIN_IP_LIMIT = "100000"; await db.rateLimitBucket.deleteMany({ where: { key: `login:ip:${shared}` } }); }
  });
});

describe("two-factor login", () => {
  const withMfa = async () => { const secret = generateSecret(); const u = await mk({ mfaEnabled: true, mfaSecretEnc: encrypt(secret) }); return { u, secret }; };
  it("asks for a code only AFTER the password is right (never reveals who has 2FA)", async () => {
    const { u } = await withMfa();
    expect(await login(u.email, "wrong-wrong-1")).toEqual({ status: "invalid" });
    expect(await login(u.email, PW)).toEqual({ status: "mfa_required" });
  });
  it("accepts a correct code once; the same code can't be replayed", async () => {
    const { u, secret } = await withMfa(); const now = Date.now();
    expect(await login(u.email, PW, totp(secret, now))).toMatchObject({ status: "ok" });
    expect(await login(u.email, PW, totp(secret, now))).toEqual({ status: "mfa_invalid" });
  });
  it("a wrong code counts as a failure and eventually locks the account", async () => {
    const { u } = await withMfa();
    for (let i = 0; i < MAX_FAILS; i++) expect(await login(u.email, PW, "000000")).toEqual({ status: "mfa_invalid" });
    expect((await db.user.findUniqueOrThrow({ where: { id: u.id } })).lockedUntil).not.toBeNull();
  });
  it("backup codes work exactly once", async () => {
    const { u } = await withMfa(); const [c1, c2] = newBackupCodes(2);
    await db.mfaBackupCode.createMany({ data: [c1, c2].map((c) => ({ userId: u.id, codeHash: sha256(c) })) });
    expect(await login(u.email, PW, c1.toUpperCase())).toMatchObject({ status: "ok" });
    expect(await login(u.email, PW, c1)).toEqual({ status: "mfa_invalid" });                              // already used
    expect(await login(u.email, PW, c2.replace("-", ""))).toMatchObject({ status: "ok" });                // dash optional
  });
  it("two simultaneous submissions of one code: only one succeeds", async () => {
    const { u, secret } = await withMfa(); const code = totp(secret);
    const r = await Promise.all([login(u.email, PW, code), login(u.email, PW, code)]);
    expect(r.filter((x) => x.status === "ok")).toHaveLength(1);
  });
});

describe("one-time login tickets (the only thing Auth.js accepts)", () => {
  it("works once, then never again", async () => {
    const u = await mk(); const t = await createLoginTicket(u.id);
    expect(await consumeLoginTicket(t)).toBe(u.id); expect(await consumeLoginTicket(t)).toBeNull();
  });
  it("rejects expired, unknown, malformed and wrong-kind tokens", async () => {
    const u = await mk(); const t = await createLoginTicket(u.id);
    await db.authToken.updateMany({ where: { tokenHash: sha256(t) }, data: { expiresAt: new Date(Date.now() - 1000) } });
    expect(await consumeLoginTicket(t)).toBeNull();
    for (const bad of ["", "short", "x".repeat(300), "not-a-real-ticket-not-a-real-ticket"]) expect(await consumeLoginTicket(bad)).toBeNull();
    const reset = await createToken(u.id, "PASSWORD_RESET"); expect(await consumeLoginTicket(reset)).toBeNull(); // a reset link is not a login ticket
  });
  it("20 simultaneous uses of one ticket: exactly one wins", async () => {
    const u = await mk(); const t = await createLoginTicket(u.id);
    const r = await Promise.all(Array.from({ length: 20 }, () => consumeLoginTicket(t)));
    expect(r.filter(Boolean)).toHaveLength(1);
  });
});

describe("single-use email and reset tokens", () => {
  it("stores only a hash, never the secret", async () => {
    const u = await mk(); const t = await createToken(u.id, "EMAIL_VERIFY");
    const row = await db.authToken.findFirstOrThrow({ where: { userId: u.id, kind: "EMAIL_VERIFY" } });
    expect(row.tokenHash).toBe(sha256(t)); expect(JSON.stringify(row)).not.toContain(t);
  });
  it("a new reset link voids the previous one", async () => {
    const u = await mk(); const old = await createToken(u.id, "PASSWORD_RESET"); const fresh = await createToken(u.id, "PASSWORD_RESET");
    expect(await consumeToken(old, "PASSWORD_RESET")).toBeNull(); expect(await consumeToken(fresh, "PASSWORD_RESET")).toBe(u.id); expect(await consumeToken(fresh, "PASSWORD_RESET")).toBeNull();
  });
  it("a verify link can't be used as a reset link or vice versa", async () => {
    const u = await mk(); const v = await createToken(u.id, "EMAIL_VERIFY");
    expect(await consumeToken(v, "PASSWORD_RESET")).toBeNull(); expect(await consumeToken(v, "EMAIL_VERIFY")).toBe(u.id);
  });
  it("reset links expire after an hour, verify links after a day", async () => {
    const u = await mk(); const r = await createToken(u.id, "PASSWORD_RESET");
    const row = await db.authToken.findFirstOrThrow({ where: { tokenHash: sha256(r) } });
    expect(row.expiresAt.getTime() - row.createdAt.getTime()).toBeLessThanOrEqual(3_600_000 + 1000);
    const v = await createToken(u.id, "EMAIL_VERIFY"); const vr = await db.authToken.findFirstOrThrow({ where: { tokenHash: sha256(v) } });
    expect(vr.expiresAt.getTime() - vr.createdAt.getTime()).toBeLessThanOrEqual(24 * 3_600_000 + 1000);
  });
});

import { verifyOtp, startOtp, pendingUser, OTP_MAX_ATTEMPTS } from "../src/lib/security/otp";
describe("first sign-in code", () => {
  const codeFor = async (userId: string) => { const m = await db.emailMessage.findFirstOrThrow({ where: { to: (await db.user.findUniqueOrThrow({ where: { id: userId } })).email, kind: "login-otp" }, orderBy: { createdAt: "desc" } }); return /\b(\d{6})\b/.exec(m.body)![1]; };
  it("an unverified customer with the right password gets no session, only a code by email", async () => {
    const u = await mk({ emailVerified: null });
    const r = await verifyLogin({ email: u.email, password: PW, ip: "10.9.0.1" });
    expect(r.status).toBe("otp_required");
    if (r.status !== "otp_required") return;
    expect((await pendingUser(r.handle))?.id).toBe(u.id);
    expect(await db.emailMessage.count({ where: { to: u.email, kind: "login-otp" } })).toBe(1);
    expect((await verifyLogin({ email: u.email, password: "wrong-password-1", ip: "10.9.0.2" })).status).toBe("invalid");   // wrong password never reaches the code step
  });
  it("the code works once, verifies the email, and a wrong one is counted", async () => {
    const u = await mk({ emailVerified: null });
    const r = await verifyLogin({ email: u.email, password: PW, ip: "10.9.0.3" });
    if (r.status !== "otp_required") throw new Error("expected otp_required");
    const good = await codeFor(u.id), bad = good === "000000" ? "111111" : "000000";
    expect(await verifyOtp(r.handle, bad)).toEqual({ ok: false, reason: "invalid" });
    expect(await verifyOtp(r.handle, good)).toEqual({ ok: true, userId: u.id });
    expect((await db.user.findUniqueOrThrow({ where: { id: u.id } })).emailVerified).not.toBeNull();
    expect((await verifyOtp(r.handle, good)).ok).toBe(false);                                   // single use
    expect((await verifyLogin({ email: u.email, password: PW, ip: "10.9.0.4" })).status).toBe("ok"); // later sign-ins need no code
  });
  it(`locks the code after ${OTP_MAX_ATTEMPTS} wrong tries, even for the right code; a fresh code works`, async () => {
    const u = await mk({ emailVerified: null });
    const r = await verifyLogin({ email: u.email, password: PW, ip: "10.9.0.5" });
    if (r.status !== "otp_required") throw new Error("expected otp_required");
    const good = await codeFor(u.id), bad = good === "000000" ? "111111" : "000000";
    for (let i = 0; i < OTP_MAX_ATTEMPTS; i++) await verifyOtp(r.handle, bad);
    expect((await verifyOtp(r.handle, good)).ok).toBe(false);
    await db.rateLimitBucket.deleteMany({});
    await startOtp(u.id, r.handle);
    expect(await verifyOtp(r.handle, await codeFor(u.id))).toEqual({ ok: true, userId: u.id });
  });
  it("admins and already-verified users skip the code; expired or made-up handles are refused", async () => {
    const a = await mk({ role: "ADMIN", emailVerified: null });
    expect((await verifyLogin({ email: a.email, password: PW, ip: "10.9.0.6" })).status).toBe("ok");
    expect(await pendingUser("x".repeat(30))).toBeNull();
    expect((await verifyOtp("x".repeat(30), "123456")).ok).toBe(false);
  });
});
