# Deploying on DigitalOcean App Platform (Bangalore)

The app is built from the `Dockerfile` in this repo, runs on port 8080, applies database migrations before each release, and a scheduled job runs the background tasks every 5 minutes. Do it as **staging first** on the `*.ondigitalocean.app` address; only point sarvesukhinah.com at it after the checks pass.

## 1. Accounts and resources (you)
1. **DigitalOcean** account (digitalocean.com), with billing added.
2. **GitHub**: the code goes into a *private* repository that App Platform builds from (the repo name is set in `.do/app.yaml`).
3. **Managed PostgreSQL** (DigitalOcean → Databases → Create → PostgreSQL 16, region **Bangalore (BLR1)**). Add the App Platform app as a trusted source later. Copy the **connection string** (with `sslmode=require`).
4. **Spaces bucket** for uploaded documents, the images and the tracking sheet (DigitalOcean → Spaces → Create, region **Bangalore (BLR1)**, keep *file listing restricted*). Create an access key. Values: `S3_ENDPOINT=https://blr1.digitaloceanspaces.com`, `S3_REGION=blr1`, `S3_BUCKET=<bucket name>`, plus the key id and secret.

## 2. Create the app
Dashboard → Apps → Create App → GitHub → choose the repo and branch `main` → *Edit* so it matches `.do/app.yaml`, or use the CLI: `doctl apps create --spec .do/app.yaml`. Set the environment variables below as **Encrypted**.

| Variable | Value |
|---|---|
| `DATABASE_URL` | the Postgres connection string (`sslmode=require`) |
| `AUTH_SECRET`, `MFA_ENCRYPTION_KEY` | two new random 32+ character values |
| `APP_URL`, `AUTH_URL` | the https address (the `.ondigitalocean.app` one first, the real domain later) |
| `CRON_SECRET` | a new random value, the same for the web service and the cron job |
| `STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from Spaces |
| `RESEND_API_KEY`, `EMAIL_FROM` | `SarveSukhinah <no-reply@sarvesukhinah.com>` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | your Google client |
| `PAYMENT_PROVIDER=stripe`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | start with the Stripe **test** key |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | when you have a sender number |
| `AUTH_TRUST_HOST=true` | needed behind App Platform's proxy |

Do **not** set `ALLOW_MOCK_PAYMENTS`, `ALLOW_DEV_OUTBOX`, `DEV_OUTBOX_PUBLIC`, `ALLOW_LOCAL_STORAGE`, `DISABLE_BREACH_CHECK` or any `REQUIRE_*=false`.

## 3. First-time data (from your computer, against the production database)
The first release creates the tables (the `migrate` job). Then load the starting data once:
```
export PATH=~/.local/node/bin:$PATH && cd ~/panditseva
export DATABASE_URL='<production connection string>'
npx tsx prisma/seed.ts                 # catalogue, cities, price tables
npx tsx scripts/seed-legal.mts         # legal templates (as drafts)
ADMIN_EMAIL=… ADMIN_PASSWORD='…' npx tsx scripts/create-admin.mts
S3_… (set) npx tsx scripts/migrate-storage.mts   # moves the local images to Spaces
```
Open the production database's trusted sources so your computer's IP can connect while you do this, then remove it.

## 4. Check, then go live
- `NODE_ENV=production npm run preflight` (with the production variables) must show no FAIL.
- Register, receive the emailed code, book, pay with a Stripe **test** card, see the admin alerts.
- Stripe webhook: `https://<address>/api/webhooks/stripe` → put `whsec_…` in `STRIPE_WEBHOOK_SECRET`. Google: add `https://<address>/api/auth/callback/google`.
- Domain: App → Settings → Domains → add `sarvesukhinah.com` and `www`; put the records DigitalOcean shows into GoDaddy DNS (replacing the old Firebase address record). Switch Stripe to live keys last.

## Notes
- The `Dockerfile` and `.do/app.yaml` were written without running Docker or DigitalOcean from this machine, so expect to fix small things on the first build (the scheduled-job and pre-deploy sections especially). The production build itself was verified without a database.
- Costs are a basic web instance, a small managed database and a Spaces bucket (billed monthly by DigitalOcean).
