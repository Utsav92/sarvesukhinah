import crypto from "node:crypto";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/mailer";

const DAY = 86_400_000;
const istDay = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD
export const fmtFestivalDate = (d: Date) => d.toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long", year: "numeric" });

/** Unsubscribe links work without signing in: HMAC(userId) with the server secret. */
const secret = () => { const s = process.env.AUTH_SECRET; if (!s) throw new Error("AUTH_SECRET must be set"); return s; };
export const unsubToken = (userId: string) => crypto.createHmac("sha256", secret()).update(`unsub:${userId}`).digest("base64url");
export const unsubValid = (userId: string, t: string) => { try { const a = Buffer.from(unsubToken(userId)), b = Buffer.from(t); return a.length === b.length && crypto.timingSafeEqual(a, b); } catch { return false; } };
export const unsubUrl = (userId: string) => `${appUrl()}/unsubscribe?u=${encodeURIComponent(userId)}&t=${unsubToken(userId)}`;

/** Festivals whose invitation window is open: confirmed, active, dated, from `daysBefore` days ahead until the day itself. */
export async function dueFestivals(now = new Date()) {
  const today = new Date(`${istDay(now)}T00:00:00Z`);
  const all = await db.festival.findMany({ where: { confirmed: true, active: true, date: { not: null } } });
  return all.filter((f) => f.date! >= today && f.date!.getTime() - today.getTime() <= f.daysBefore * DAY);
}

export async function upcomingFestivals(now = new Date(), withinDays = 30) {
  const today = new Date(`${istDay(now)}T00:00:00Z`), end = new Date(today.getTime() + withinDays * DAY);
  return db.festival.findMany({ where: { confirmed: true, active: true, date: { gte: today, lte: end } }, orderBy: { date: "asc" } });
}
