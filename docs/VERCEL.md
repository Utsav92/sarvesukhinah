# Deploying on Vercel

Everything here is done **staging first**: you get a `https://…vercel.app` address to test on. Do not point sarvesukhinah.com at it until the checks pass.

## 0. One-time accounts (you)
1. **Vercel** account (vercel.com, sign up with GitHub or email).
2. **Database**: a managed PostgreSQL. Easiest: Vercel dashboard → Storage → *Create* → **Neon** (Postgres). It gives you a `DATABASE_URL`. Choose **Singapore** (or Mumbai if offered); use the same region for the Vercel function.
3. **File storage** (uploaded documents and the images): a private Vercel Blob store (`npx vercel blob create-store <name> --access private`), which adds `BLOB_READ_WRITE_TOKEN` to the project. Files are stored with private access, so they have no public URL; the site serves approved images through its own `/media` route and documents only to authorised admins. An S3-compatible bucket (Cloudflare R2, AWS S3) also works. (Vercel's serverless disk is wiped, so local storage cannot be used.)

## 1. Log in once (you)
In your Terminal:
```
export PATH=~/.local/node/bin:$PATH
cd ~/panditseva
npx vercel login
```
Follow the browser prompt. Then tell me "logged in" and I run the rest.

## 2. Environment variables
Set these in the Vercel project (Settings → Environment Variables, *Production*), or let me set them with `vercel env add`. Never commit them.

| Variable | Value |
|---|---|
| `DATABASE_URL` | from Neon (use the **pooled** connection string) |
| `AUTH_SECRET`, `MFA_ENCRYPTION_KEY` | two new random 32+ character values (not the ones used locally) |
| `APP_URL`, `AUTH_URL` | the https address (the `.vercel.app` one at first, the real domain later) |
| `CRON_SECRET` | a new random value (Vercel sends it to the cron route automatically) |
| `STORAGE_DRIVER=vercel-blob` and `BLOB_READ_WRITE_TOKEN` | from the Blob store (added automatically) |
| or `STORAGE_DRIVER=s3`, `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | from R2/S3 |
| `ADMIN_BOOTSTRAP_EMAIL` (optional, first deploy only) | creates that ADMIN with a random unseen password; set your own via Forgot password, then remove the variable |
| `RESEND_API_KEY`, `EMAIL_FROM` | `SarveSukhinah <no-reply@sarvesukhinah.com>` |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | your Google client |
| `PAYMENT_PROVIDER` | `stripe` (test key first) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | see docs/STRIPE.md |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | once you have a sender number |
| `OPENAI_API_KEY` | optional (assistant) |

Do **not** set: `ALLOW_MOCK_PAYMENTS`, `ALLOW_DEV_OUTBOX`, `DEV_OUTBOX_PUBLIC`, `ALLOW_LOCAL_STORAGE`, `DISABLE_BREACH_CHECK`, `REQUIRE_*=false`.

## 3. Deploy
```
npx vercel link            # create/choose the project
npx vercel --prod=false    # a preview deployment (staging)
```
Then set up the database once, from your machine, against the **production** database:
```
DATABASE_URL='<neon url>' npx prisma migrate deploy
DATABASE_URL='<neon url>' npx tsx prisma/seed.ts          # catalogue, cities, prices
DATABASE_URL='<neon url>' npx tsx scripts/seed-legal.mts
ADMIN_EMAIL=… ADMIN_PASSWORD='…' DATABASE_URL='<neon url>' npx tsx scripts/create-admin.mts
DATABASE_URL='<neon url>' npx tsx scripts/upload-approved-media.mts   # uploads only approved images to the store (needs STORAGE_DRIVER + token set)
```

## 4. Check, then go live
- `NODE_ENV=production npm run preflight` with the production variables loaded must show no FAIL.
- Register, receive the emailed code, book, pay with a Stripe **test** card, see the admin alerts.
- Stripe webhook: add `https://<address>/api/webhooks/stripe` in Stripe and put its `whsec_…` in `STRIPE_WEBHOOK_SECRET`.
- Google: add `https://<address>/api/auth/callback/google` to the OAuth client.
- Only then: Vercel → Project → Domains → add `sarvesukhinah.com` and `www.sarvesukhinah.com`, and put the exact DNS records Vercel shows into GoDaddy (replacing the old Firebase address record). Switch Stripe to live keys last.

## Notes
- The scheduled job runs **daily** in `vercel.json` because Vercel's free plan only allows daily crons. Request expiry, subscription lapses, reminders and festival emails run in it. On the Pro plan change the schedule to `*/5 * * * *`.
- **Region:** pick it in the Vercel dashboard (Project → Settings → Functions → Function Region), not in code, because the choices depend on your plan. Choose the nearest to India that is offered (Mumbai if listed, otherwise Singapore) and put the Neon database in the same region, so the app and database are close to each other.
