// DB helper for E2E, run via tsx (ESM-safe). Usage: tsx e2e/helper.mts <cmd> [arg]
import "dotenv/config";
import bcrypt from "bcryptjs";
import fs from "node:fs/promises";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
const [cmd, argv1] = process.argv.slice(2);
let arg = argv1;

const PW = "correct-horse-battery-1";
if (cmd === "seed-provider") {
  // Approved test provider ("isDemo" so it never counts as real coverage) offering Griha Pravesh in Mumbai.
  const u = await db.user.create({ data: { email: arg, name: "E2E Pandit", role: "PANDIT", emailVerified: new Date(), passwordHash: await bcrypt.hash(PW, 10) } });
  const p = await db.providerProfile.create({ data: { userId: u.id, displayName: "E2E Pandit Verma", languages: ["Hindi", "English"], status: "APPROVED", isDemo: false } });
  const city = await db.city.findUniqueOrThrow({ where: { slug: "mumbai" } });
  const svc = await db.service.findUniqueOrThrow({ where: { slug: "griha-pravesh" } });
  await db.providerServiceArea.create({ data: { providerId: p.id, cityId: city.id } });
  await db.providerOffering.create({ data: { providerId: p.id, serviceId: svc.id, mode: "CUSTOM_QUOTE" } });
} else if (cmd === "add-online-area") {
  // Lets the pandit (arg = email) serve the online US/UK ceremonies. Also pins the FX rates the spec asserts on.
  const p = await db.providerProfile.findFirstOrThrow({ where: { user: { email: arg } } });
  for (const slug of ["online-us", "online-gb"]) { const c = await db.city.findUniqueOrThrow({ where: { slug } }); await db.providerServiceArea.create({ data: { providerId: p.id, cityId: c.id } }); }
  await db.companySettings.update({ where: { id: 1 }, data: { fxUsdPerInr: 1 / 85, fxGbpPerInr: 1 / 107 } });
} else if (cmd === "seed-confirmed") {
  // A paid, confirmed booking whose ceremony time has already started. arg = "providerEmail,customerEmail"
  const [pe, ce] = arg.split(",");
  const prov = await db.providerProfile.findFirstOrThrow({ where: { user: { email: pe } } });
  const cust = await db.user.findUniqueOrThrow({ where: { email: ce } });
  const svc = await db.service.findUniqueOrThrow({ where: { slug: "griha-pravesh" } });
  const city = await db.city.findUniqueOrThrow({ where: { slug: "mumbai" } });
  const b = await db.booking.create({ data: { reference: "PS-E2E" + Date.now().toString(16).toUpperCase().slice(-6), customerId: cust.id, providerId: prov.id, serviceId: svc.id, cityId: city.id, status: "CONFIRMED", venue: "E2E venue, Mumbai", scheduledAt: new Date(Date.now() - 3_600_000) } });
  await db.quote.create({ data: { bookingId: b.id, providerId: prov.id, status: "ACCEPTED", feePaise: 500000, totalPaise: 500000 } });
  console.log("REF=" + b.reference);
} else if (cmd === "seed-media") {
  // arg = "APPROVED" | "PENDING" (optionally "APPROVED:city:pune" to bind a site slot). Writes a tiny valid PNG to private storage.
  const sharp = (await import("sharp")).default;
  const png = await sharp({ create: { width: 8, height: 8, channels: 3, background: { r: 101, g: 28, b: 50 } } }).png().toBuffer(); // a real, decodable PNG
  const [status, ...slot] = arg.split(":");
  arg = status;
  const key = `media/e2e-${Date.now()}-${status}.png`;
  await fs.mkdir("private-uploads/media", { recursive: true }); await fs.writeFile(`private-uploads/${key}`, png);
  const a = await db.mediaAsset.create({ data: { url: key, mime: "image/png", provider: "openai", model: "e2e", prompt: "e2e asset", purpose: slot.length ? slot.join(":") : "e2e", approval: arg as "APPROVED" | "PENDING" } });
  console.log("ID=" + a.id);
} else if (cmd === "reset-content") {
  // remove draft fixtures (never touches real catalogue rows)
  const fx = await db.service.findMany({ where: { slug: { startsWith: "e2e-draft-" } }, select: { id: true } });
  await db.priceEstimate.deleteMany({ where: { serviceId: { in: fx.map((f) => f.id) } } });
  await db.service.deleteMany({ where: { id: { in: fx.map((f) => f.id) } } });
  await db.knowledgeArticle.deleteMany({ where: { title: { startsWith: "E2E " } } });
  const m = await db.mediaAsset.findMany({ where: { prompt: "e2e asset" } });
  for (const a of m) await fs.rm(`private-uploads/${a.url}`, { force: true });
  await db.mediaAsset.deleteMany({ where: { prompt: "e2e asset" } });
  await db.auditLog.deleteMany({ where: { action: { in: ["catalogue.updated", "knowledge.created", "knowledge.updated", "image.approved", "image.rejected"] } } });
} else if (cmd === "seed-draft-service") {
  // arg = "priced" | "unpriced": an unpublished ceremony with placeholder copy (a stable stand-in for "draft").
  const cat = await db.category.findUniqueOrThrow({ where: { slug: "ganesh" } });
  const slug = `e2e-draft-${arg}`;
  await db.service.deleteMany({ where: { slug } });
  const svc = await db.service.create({ data: { canonicalId: `SVC-${slug.toUpperCase()}`, slug, title: `E2E Draft ${arg === "priced" ? "Priced" : "Unpriced"}`, categoryId: cat.id, summary: "Description pending editorial review.", status: "DRAFT" } });
  if (arg === "priced") await db.priceEstimate.create({ data: { serviceId: svc.id, component: "PANDIT_FEE", variant: "", minPaise: 210_000, maxPaise: 500_000 } });
} else if (cmd === "reset-legal") {
  const { TEMPLATES } = await import("../src/lib/legal");
  for (const t of TEMPLATES) await db.legalPage.updateMany({ where: { slug: t.slug }, data: { title: t.title, body: t.body, status: "DRAFT", reviewedBy: null, reviewedAt: null } });
  await db.auditLog.deleteMany({ where: { action: { in: ["legal.saved", "legal.published"] } } });
} else if (cmd === "reset-settings") {
  await db.companySettings.update({ where: { id: 1 }, data: { providerMonthlyFeePaise: 100000, providerAnnualFeePaise: 1200000, platformFeeBps: 0, taxBps: 0, adminAlertName: "Janak Pandya", adminAlertPhone: "+919223582858", adminAlertEmail: "pandyajanak9940@gmail.com", fxUsdPerInr: 0.0118, fxGbpPerInr: 0.0093, detailsConfirmed: false, registeredAddress: null, supportEmail: null, fullRefundHours: 48, latePartialRefundBps: 0 } });
  await db.auditLog.deleteMany({ where: { action: "settings.updated" } });
} else if (cmd === "last-link") {
  // arg = "email,kind": prints the link from the newest dev-outbox email of that kind
  const [to, kind] = arg.split(",");
  const m = await db.emailMessage.findFirst({ where: { to, kind, provider: "dev-outbox" }, orderBy: { createdAt: "desc" } });
  console.log("LINK=" + (m ? (/https?:\/\/\S+/.exec(m.body)?.[0] ?? "") : "NONE"));
} else if (cmd === "last-otp") {
  const m = await db.emailMessage.findFirstOrThrow({ where: { to: arg, kind: "login-otp" }, orderBy: { createdAt: "desc" } });
  console.log("OTP=" + /\b(\d{6})\b/.exec(m.body)![1]);
} else if (cmd === "emails-count") {
  const [to, kind] = arg.split(",");
  console.log("COUNT=" + (await db.emailMessage.count({ where: { to, kind } })));
} else if (cmd === "get-user") {
  const u = await db.user.findUniqueOrThrow({ where: { email: arg } });
  console.log("USER=" + JSON.stringify({ failedLogins: u.failedLogins, locked: !!u.lockedUntil && u.lockedUntil > new Date(), mfa: u.mfaEnabled, verified: !!u.emailVerified, sv: u.sessionVersion, secretStored: !!u.mfaSecretEnc }));
} else if (cmd === "mfa-secret") {
  const { decrypt } = await import("../src/lib/security/crypto");
  const u = await db.user.findUniqueOrThrow({ where: { email: arg } });
  console.log("SECRET=" + (u.mfaSecretEnc ? decrypt(u.mfaSecretEnc) : "NONE"));
} else if (cmd === "totp-next") {
  const { totp } = await import("../src/lib/security/totp");
  console.log("CODE=" + totp(arg, Date.now() + 30_000)); // the NEXT 30-second window (accepted, and newer than the enrolment step)
} else if (cmd === "totp") {
  const { totp } = await import("../src/lib/security/totp");
  console.log("CODE=" + totp(arg));
} else if (cmd === "seed-submitted-provider") {
  const city = await db.city.findUniqueOrThrow({ where: { slug: "mumbai" } });
  const u = await db.user.create({ data: { email: arg, name: "E2E Pending", role: "PANDIT", emailVerified: new Date(), passwordHash: await bcrypt.hash(PW, 10) } });
  const p = await db.providerProfile.create({ data: { userId: u.id, displayName: "E2E Pending Pandit", languages: ["Hindi"], status: "SUBMITTED", isDemo: false } });
  await db.providerServiceArea.create({ data: { providerId: p.id, cityId: city.id } });
  await db.verificationDocument.create({ data: { providerId: p.id, kind: "Background check form", storageKey: `e2e/${p.id}.pdf` } });
} else if (cmd === "clear-limits") {
  await db.rateLimitBucket.deleteMany({});
} else if (cmd === "create-customer") {
  await db.user.create({ data: { email: arg, name: "E2E Customer", role: "CUSTOMER", emailVerified: new Date(), passwordHash: await bcrypt.hash(PW, 10) } });
} else if (cmd === "create-admin") {
  await db.user.create({ data: { email: arg, name: "E2E Admin", role: "ADMIN", emailVerified: new Date(), passwordHash: await bcrypt.hash("correct-horse-battery-1", 10) } });
} else if (cmd === "backdate") {
  // Moves the ceremony of the customer's latest booking (arg = email) into the past so the pandit can mark it complete.
  const b = await db.booking.findFirstOrThrow({ where: { customer: { email: arg } }, orderBy: { createdAt: "desc" } });
  await db.booking.update({ where: { id: b.id }, data: { scheduledAt: new Date(Date.now() - 3 * 3_600_000) } });
} else if (cmd === "cleanup") {
  const ids = (await db.user.findMany({ where: { email: { startsWith: "e2e-", endsWith: "@example.test" } }, select: { id: true } })).map((u) => u.id);
  const pids = (await db.providerProfile.findMany({ where: { userId: { in: ids } }, select: { id: true } })).map((p) => p.id);
  await db.emailMessage.deleteMany({ where: { to: { startsWith: "e2e-" } } });
  await db.emailMessage.deleteMany({ where: { OR: [{ subject: { startsWith: "New booking request " } }, { subject: { startsWith: "Booking confirmed " } }] } });
  await db.rateLimitBucket.deleteMany({});
  await db.auditLog.deleteMany({ where: { action: { startsWith: "auth." } } }); // security-event residue (dev DB only)
  await db.review.deleteMany({ where: { author: { email: { startsWith: "e2e-", endsWith: "@example.test" } } } });
  const bks = (await db.booking.findMany({ where: { OR: [{ customerId: { in: ids } }, { providerId: { in: pids } }] }, select: { id: true } })).map((b) => b.id);
  await db.notification.deleteMany({ where: { userId: { in: ids } } });
  await db.slotHold.deleteMany({ where: { bookingId: { in: bks } } });
  await db.bookingEvent.deleteMany({ where: { bookingId: { in: bks } } });
  await db.quote.deleteMany({ where: { bookingId: { in: bks } } });
  await db.booking.deleteMany({ where: { id: { in: bks } } });
  await db.availabilitySlot.deleteMany({ where: { providerId: { in: pids } } });
  await db.verificationDocument.deleteMany({ where: { providerId: { in: pids } } });
  await db.providerOffering.deleteMany({ where: { providerId: { in: pids } } });
  await db.providerServiceArea.deleteMany({ where: { providerId: { in: pids } } });
  await db.providerProfile.deleteMany({ where: { id: { in: pids } } });
  await db.auditLog.deleteMany({ where: { actorId: { in: ids } } });
  await db.user.deleteMany({ where: { id: { in: ids } } });
  for (const id of ids) await fs.rm(`private-uploads/${id}`, { recursive: true, force: true });
} else if (cmd === "audit-count") {
  console.log("COUNT=" + await db.auditLog.count({ where: { action: { in: ["provider.approved", "document.viewed", "provider.submitted"] } } }));
}
await db.$disconnect();
