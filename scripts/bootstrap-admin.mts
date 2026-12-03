// Build-time, idempotent: if ADMIN_BOOTSTRAP_EMAIL is set, make sure that user exists as an ADMIN. A new account gets a random,
// never-displayed password; the owner sets their own through "Forgot password" and then enrols 2FA. An existing account's
// password is never changed. Remove ADMIN_BOOTSTRAP_EMAIL after the first successful deploy.
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim().toLowerCase();
if (!email) { console.log("admin bootstrap: not requested"); process.exit(0); }
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });
const existing = await db.user.findUnique({ where: { email } });
if (existing) {
  if (existing.role !== "ADMIN") await db.user.update({ where: { email }, data: { role: "ADMIN" } });
  console.log("admin bootstrap: account already exists; password untouched");
} else {
  const passwordHash = await bcrypt.hash(crypto.randomBytes(36).toString("base64url"), 12);
  await db.user.create({ data: { email, name: process.env.ADMIN_BOOTSTRAP_NAME || "Admin", phone: process.env.ADMIN_BOOTSTRAP_PHONE || null, role: "ADMIN", passwordHash, emailVerified: new Date() } });
  console.log("admin bootstrap: account created");
}
console.log("admin bootstrap: admin accounts in database =", await db.user.count({ where: { role: "ADMIN" } }));
await db.$disconnect();
