import { describe, it, expect, afterAll } from "vitest";
import { db } from "../src/lib/db";
import { dueFestivals, unsubToken, unsubValid } from "../src/lib/festivals";

const tag = `fv-${Date.now()}`;
const users: string[] = [], fests: string[] = [];
const istToday = new Date(`${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}T00:00:00Z`);
const inDays = (n: number) => new Date(istToday.getTime() + n * 86_400_000);
const mkFest = async (slug: string, o: object = {}) => { const f = await db.festival.create({ data: { slug: `${tag}-${slug}`, name: `Fest ${slug}`, blurb: "A blessed day.", confirmed: true, active: true, daysBefore: 10, ...o } }); fests.push(f.id); return f; };
const mkUser = async (n: string, o: object = {}) => { const u = await db.user.create({ data: { email: `${tag}-${n}@example.test`, name: n, role: "CUSTOMER", emailVerified: new Date(), ...o } }); users.push(u.id); return u; };
afterAll(async () => {
  await db.marketingInvite.deleteMany({ where: { festivalId: { in: fests } } });
  await db.notification.deleteMany({ where: { userId: { in: users } } });
  await db.emailMessage.deleteMany({ where: { to: { startsWith: tag } } });
  await db.festival.deleteMany({ where: { id: { in: fests } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
}, 30_000);

describe("which festivals are due", () => {
  it("opens the window `daysBefore` days ahead, only for confirmed active dated festivals", async () => {
    const soon = await mkFest("soon", { date: inDays(5) }), today = await mkFest("today", { date: inDays(0) });
    const far = await mkFest("far", { date: inDays(30) }), past = await mkFest("past", { date: inDays(-1) });
    const unconf = await mkFest("unconf", { date: inDays(3), confirmed: false }), off = await mkFest("off", { date: inDays(3), active: false }), undated = await mkFest("undated", {});
    const ids = new Set((await dueFestivals()).map((f) => f.id));
    expect([soon.id, today.id].every((i) => ids.has(i))).toBe(true);
    expect([far.id, past.id, unconf.id, off.id, undated.id].some((i) => ids.has(i))).toBe(false);
  });
});

describe("unsubscribe links", () => {
  it("are tied to one user and can't be forged", () => {
    const t = unsubToken("user-1");
    expect(unsubValid("user-1", t)).toBe(true);
    expect(unsubValid("user-2", t)).toBe(false);
    expect(unsubValid("user-1", t.slice(0, -2) + "xx")).toBe(false);
    expect(unsubValid("user-1", "")).toBe(false);
  });
});
