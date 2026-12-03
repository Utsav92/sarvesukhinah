// Creates/updates an ADMIN user. Usage: ADMIN_EMAIL=.. ADMIN_PASSWORD=.. npx tsx scripts/create-admin.mts
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env;
if (!email || !pw || pw.length < 12) { console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ chars)"); process.exit(1); }
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const passwordHash = await bcrypt.hash(pw, 12);
await db.user.upsert({ where: { email }, update: { role: "ADMIN", passwordHash }, create: { email, name: "Admin", role: "ADMIN", passwordHash, emailVerified: new Date() } });
console.log("Admin ready:", email);
await db.$disconnect();
