// Imports the indicative price catalogue (prisma/price-catalogue.ts). Idempotent: re-running updates in place.
import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { importPrices } from "../prisma/import-prices";
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const r = await importPrices(db);
console.log(JSON.stringify({ ...r, createdNewCount: r.createdNew.length }, null, 1));
await db.$disconnect();
