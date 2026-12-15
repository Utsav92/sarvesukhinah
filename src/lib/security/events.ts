import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import { coarseIp } from "@/lib/security/ratelimit";

/** Security events go to the audit log under "auth.*" so the user can see their own recent activity. */
export const securityEvent = (action: string, userId: string | null, ip?: string, meta: Record<string, unknown> = {}) =>
  db.auditLog.create({ data: { actorId: userId, action: `auth.${action}`, target: userId, meta: { ...(ip ? { ip: coarseIp(ip) } : {}), ...meta } as Prisma.InputJsonValue } }).then(() => undefined).catch(() => undefined);
