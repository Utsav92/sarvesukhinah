import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
export const audit = (actorId: string, action: string, target?: string, meta?: Prisma.InputJsonValue) =>
  db.auditLog.create({ data: { actorId, action, target, meta } });
