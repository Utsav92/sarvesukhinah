import { db } from "@/lib/db";

export type Limit = { allowed: boolean; remaining: number; resetAt: Date };

/**
 * Shared, database-backed fixed-window rate limiter (atomic upsert), so limits hold across serverless instances.
 * The in-memory limiter in lib/rate-limit.ts is NOT used for authentication any more.
 */
export async function hit(key: string, max: number, windowMs: number): Promise<Limit> {
  const rows = await db.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimitBucket" ("key", "count", "resetAt") VALUES (${key}, 1, now() + ${windowMs / 1000} * interval '1 second')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimitBucket"."resetAt" <= now() THEN 1 ELSE "RateLimitBucket"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimitBucket"."resetAt" <= now() THEN now() + ${windowMs / 1000} * interval '1 second' ELSE "RateLimitBucket"."resetAt" END
    RETURNING "count", "resetAt"`;
  const r = rows[0];
  return { allowed: r.count <= max, remaining: Math.max(0, max - r.count), resetAt: r.resetAt };
}
/** Clear a key (e.g. after a successful login). */
export const reset = (key: string) => db.rateLimitBucket.deleteMany({ where: { key } });
/** Opportunistic cleanup of expired buckets. */
export const purgeExpired = () => db.rateLimitBucket.deleteMany({ where: { resetAt: { lt: new Date() } } });

/** Best-effort client IP. Behind Vercel/proxies the first x-forwarded-for hop is the client. */
export function clientIp(h: Headers): string {
  const xf = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (xf || h.get("x-real-ip") || "unknown").slice(0, 64);
}
/** IPs are stored truncated (IPv4 /24, IPv6 /48) in security logs: enough to spot patterns, less personal data. */
export function coarseIp(ip: string): string {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(ip)) return ip.split(".").slice(0, 3).join(".") + ".0/24";
  if (ip.includes(":")) return ip.split(":").slice(0, 3).join(":") + "::/48";
  return ip;
}
