// Approves every PENDING generated image so it shows on the site (same effect as "Approve all" in Admin → Images).
// Usage: npx tsx scripts/approve-images.mts
import "dotenv/config";
import { db } from "../src/lib/db";
const admin = await db.user.findFirst({ where: { role: "ADMIN", deletedAt: null }, select: { id: true } });
const r = await db.mediaAsset.updateMany({ where: { approval: "PENDING" }, data: { approval: "APPROVED", ...(admin ? { approvedById: admin.id } : {}) } });
console.log(`approved ${r.count} images${admin ? "" : " (no admin user found; approvedBy left empty)"}`);
await db.$disconnect();
