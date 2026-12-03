// Pre-launch checklist for the PRODUCTION environment. Run with the production env vars loaded:
//   NODE_ENV=production npx tsx scripts/preflight.mts
// Exit code 1 if any FAIL. Never prints secret values.
import "dotenv/config";
import { db } from "../src/lib/db";

const env = (k: string) => process.env[k] ?? "";
type R = { level: "PASS" | "WARN" | "FAIL"; msg: string };
const out: R[] = [];
const pass = (msg: string) => out.push({ level: "PASS", msg });
const warn = (msg: string) => out.push({ level: "WARN", msg });
const fail = (msg: string) => out.push({ level: "FAIL", msg });
const need = (ok: boolean, good: string, bad: string, soft = false) => (ok ? pass(good) : soft ? warn(bad) : fail(bad));

const s0 = await db.companySettings.findUnique({ where: { id: 1 } }).catch(() => null);
// ── Core
need(env("AUTH_SECRET").length >= 32, "AUTH_SECRET is set (32+ chars)", "AUTH_SECRET must be a random 32+ character value");
need(/^https:\/\//.test(env("APP_URL")), `APP_URL is https (${env("APP_URL")})`, "APP_URL must be the public https:// address of the site");
need(!env("AUTH_URL") || /^https:\/\//.test(env("AUTH_URL")), "AUTH_URL is empty or https", "AUTH_URL must be https in production");
need(env("MFA_ENCRYPTION_KEY").length >= 32, "MFA_ENCRYPTION_KEY is set", "MFA_ENCRYPTION_KEY should be a separate random 32+ character value", true);
need(!!env("CRON_SECRET") && env("CRON_SECRET").length >= 24, "CRON_SECRET is set", "CRON_SECRET is required so the scheduled job (expiry, reminders, festival emails) can run");
for (const k of ["ALLOW_MOCK_PAYMENTS", "ALLOW_DEV_OUTBOX", "DEV_OUTBOX_PUBLIC", "ALLOW_LOCAL_STORAGE", "DISABLE_BREACH_CHECK"]) need(!env(k), `${k} is unset`, `${k} must NOT be set in production`);
for (const k of ["REQUIRE_ADMIN_MFA", "REQUIRE_EMAIL_VERIFICATION", "REQUIRE_LOGIN_OTP"]) need(env(k) !== "false", `${k} is not disabled`, `${k}=false must not be used in production`);

// ── Database
try { await db.$queryRaw`SELECT 1`; pass("Database reachable"); } catch { fail("Database is not reachable (DATABASE_URL)"); }
const mig = await db.$queryRaw<{ n: bigint }[]>`SELECT count(*)::bigint AS n FROM "_prisma_migrations" WHERE finished_at IS NULL`.catch(() => null);
need(!!mig && Number(mig[0].n) === 0, "All migrations applied", "Run `npx prisma migrate deploy` (unfinished or missing migrations)");

// ── Email (sign-in codes, verification, reset, new-booking alert to the admin)
const mail = env("SMTP_HOST") ? "SMTP" : env("RESEND_API_KEY") ? "Resend" : "";
need(!!mail, `Email provider configured (${mail})`, "No email provider: set SMTP_HOST/SMTP_USER/SMTP_PASS (e.g. Gmail app password) or RESEND_API_KEY. Without it nobody can receive sign-in codes");
need(!!env("EMAIL_FROM"), "EMAIL_FROM is set", "EMAIL_FROM should be set, e.g. SarveSukhinah <no-reply@yourdomain.com>", true);
if (env("SMTP_HOST")?.includes("gmail")) warn("Gmail SMTP limits roughly 500 emails/day: fine to start; use Resend/SES/Postmark if volume grows");

// ── Sign-in
need(!!env("AUTH_GOOGLE_ID") && !!env("AUTH_GOOGLE_SECRET"), "Google sign-in configured", "Google sign-in is not configured (AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET)", true);

// ── Storage
need((env("STORAGE_DRIVER") === "s3" && !!env("S3_BUCKET")) || (env("STORAGE_DRIVER") === "vercel-blob" && !!env("BLOB_READ_WRITE_TOKEN")), "File storage is durable and private", "STORAGE_DRIVER must be vercel-blob (with BLOB_READ_WRITE_TOKEN) or s3 with S3_BUCKET etc. (uploads, images and the tracking sheet are lost on serverless disks otherwise)");

// ── Data and content
const s = await db.companySettings.findUnique({ where: { id: 1 } }).catch(() => null);
need(!!s?.detailsConfirmed && !!s.registeredAddress && !!s.supportEmail, "Company details confirmed (address, support email)", "Admin → Settings: enter and confirm the registered address and support email");
need(!!s?.cin && !!s?.gstin, "CIN and GSTIN entered", "CIN / GSTIN are empty: enter them in Admin → Settings if you have them", true);
need(!!s && !(Math.abs(s.fxUsdPerInr - 0.0118) < 1e-9 && Math.abs(s.fxGbpPerInr - 0.0093) < 1e-9), "Exchange rates were set by an admin", "USD/GBP exchange rates are still the placeholder defaults: set today's rates in Admin → Settings");
need(!!s && s.taxBps > 0, `Tax rate set (${(s?.taxBps ?? 0) / 100}%)`, "Tax rate is 0%: confirm GST treatment with your accountant", true);
const legal = await db.legalPage.groupBy({ by: ["status"], _count: true }).catch(() => []);
const pub = legal.find((l) => l.status === "PUBLISHED")?._count ?? 0, all = legal.reduce((n, l) => n + l._count, 0);
need(all > 0 && pub === all, `All ${all} legal pages are published`, `${pub}/${all} legal pages published: have a lawyer review and publish the rest in Admin → Legal`);
const admins = await db.user.count({ where: { role: "ADMIN", deletedAt: null } });
need(admins > 0, `${admins} admin account(s)`, "No admin account: run `npx tsx scripts/create-admin.mts`");
const adminNoMfa = await db.user.count({ where: { role: "ADMIN", deletedAt: null, mfaEnabled: false } });
need(adminNoMfa === 0, "Every admin has two-factor enabled", `${adminNoMfa} admin(s) without two-factor: they must enrol at Account → Security`);
const demo = await db.user.count({ where: { OR: [{ email: { endsWith: "@example.test" } }, { email: { startsWith: "e2e-" } }] } });
need(demo === 0, "No test accounts in the database", `${demo} test account(s) (example.test / e2e-) present: remove them`);
const approved = await db.providerProfile.count({ where: { status: "APPROVED", isDemo: false } });
need(approved > 0, `${approved} approved pandit(s)`, "No approved pandits yet: customers will have nobody to book", true);
const fests = await db.festival.count({ where: { confirmed: true, active: true, date: { gte: new Date() } } });
need(fests > 0, `${fests} confirmed upcoming festival date(s)`, "No confirmed festival dates: enter them in Admin → Festival invitations so invitation emails can go out", true);
const unpub = await db.sevaCause.count({ where: { active: true } });
if (unpub > 0) warn("Charity & Seva is live: confirm the legal structure (who receives funds, tax status, FCRA for USD/GBP) BEFORE launch");

await db.$disconnect();
const icon = { PASS: "✓", WARN: "!", FAIL: "✗" } as const;
for (const r of out) console.log(`${icon[r.level]} ${r.level.padEnd(4)} ${r.msg}`);
const f = out.filter((r) => r.level === "FAIL").length, w = out.filter((r) => r.level === "WARN").length;
console.log(`\n${f === 0 ? "No blocking problems." : `${f} blocking problem(s).`} ${w} warning(s).`);
process.exit(f === 0 ? 0 : 1);
