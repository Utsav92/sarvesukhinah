// In-memory fixed-window limiter. Fine for a single instance / dev.
// PRODUCTION: replace with a shared store (e.g. Upstash Redis) — serverless instances do not share memory.
const hits = new Map<string, { n: number; reset: number }>();

export function rateLimit(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const h = hits.get(key);
  if (!h || h.reset <= now) { hits.set(key, { n: 1, reset: now + windowMs }); return true; }
  h.n += 1;
  return h.n <= max;
}
export function _resetRateLimit() { hits.clear(); }
