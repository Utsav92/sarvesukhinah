const IST = "Asia/Kolkata";
/**
 * Like Promise.all but one query at a time. Prisma queries only start when awaited, so this keeps the background reports
 * (which run beside live requests) from grabbing every database connection at once.
 */
export async function series<T extends unknown[]>(ps: readonly [...{ [K in keyof T]: PromiseLike<T[K]> }]): Promise<T> {
  const out: unknown[] = [];
  for (const p of ps) out.push(await p);
  return out as T;
}
export const monthKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: IST }).slice(0, 7);
