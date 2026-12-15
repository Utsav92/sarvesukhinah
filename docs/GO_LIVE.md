# Go-live guide

Everything below is something only you (the account holder) can do: it needs your accounts, domain and money. The code is ready; `npm run preflight` tells you what is still missing.

## 0. Check where you stand
```
NODE_ENV=production npm run preflight
```
It prints PASS / WARN / FAIL for every item below. Fix FAILs; read WARNs. Run it again with the production environment variables loaded before the real launch.

## 1. Accounts to create
| What | For | Notes |
|---|---|---|
| Hosting (e.g. Vercel) + managed PostgreSQL (Neon, Supabase, RDS) | the site and database | Region near India. Set `DATABASE_URL`. |
| A domain | the public address | Set `APP_URL` and `AUTH_URL` to `https://yourdomain`. |
| S3-compatible bucket (Cloudflare R2 / AWS S3) | uploads, images, tracking sheet | `STORAGE_DRIVER=s3`, `S3_*`. Then move existing files: `npx tsx scripts/migrate-storage.mts`. |
| Stripe (live) | cards in INR, USD, GBP | step 3 |
| Email sender | sign-in codes, verification, password reset, festival emails | step 4 |
| Google Cloud project | "Continue with Google" | step 5 |

## 2. Deploy
1. Set the environment variables (see `.env.example` and `docs/ENVIRONMENT.md`). Never set `ALLOW_MOCK_PAYMENTS`, `ALLOW_DEV_OUTBOX`, `ALLOW_LOCAL_STORAGE`, `DISABLE_BREACH_CHECK`, `REQUIRE_*=false`.
2. `npx prisma migrate deploy` against the production database.
3. `npx tsx scripts/seed-legal.mts` (legal templates, as drafts), then create the first admin: `npx tsx scripts/create-admin.mts`, sign in and enrol two-factor (required for admins).
4. Set `CRON_SECRET` and schedule `GET /api/cron/expire` with header `Authorization: Bearer $CRON_SECRET` (Vercel: `vercel.json` already lists it every 5 minutes; Vercel Hobby only allows daily, so use a daily schedule there). It expires stale requests, lapses subscriptions, sends reminders, **festival invitations and the weekly digest**.
5. Uptime check: `GET /api/health` returns 200 when the database answers.

## 3. Stripe (live)
1. Activate the account (business details, bank) and enable INR, USD and GBP charging.
2. Dashboard → Developers → API keys: copy the **live secret key** into `STRIPE_SECRET_KEY` (use a restricted key with Checkout Sessions: write, PaymentIntents/Refunds: write).
3. Developers → Webhooks → *Add endpoint*: URL `https://yourdomain/api/webhooks/stripe`, events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired`. Copy the signing secret (`whsec_…`) into `STRIPE_WEBHOOK_SECRET`.
4. `PAYMENT_PROVIDER=stripe`.
5. Test with `npx tsx scripts/check-stripe.mts` and, in **test mode first**, `npx playwright test -c playwright.stripe.config.ts` (pays a real Stripe test checkout with card 4242 4242 4242 4242). Then make one small live payment yourself and refund it.
6. Even if the webhook is late, the customer returning from Stripe is confirmed by asking Stripe directly (`/pay/stripe/return`); the webhook remains the main, signed channel.

## 4. Email (first-time sign-in codes need this)
Pick one:
- **Gmail (quickest to start).** Google Account → Security → turn on 2-Step Verification → *App passwords* → create one for "Mail". Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=you@gmail.com`, `SMTP_PASS=<16-char app password>`, `EMAIL_FROM="SarveSukhinah <you@gmail.com>"`. Gmail allows roughly 500 emails a day, enough for codes and early festival emails.
- **Resend / SES / Postmark (recommended for scale).** Verify your domain (SPF/DKIM) and set `RESEND_API_KEY` and `EMAIL_FROM`. Use a domain address, not a personal Gmail, for marketing.
Check: register a new account; the 6-digit code should arrive in that inbox.

## 4b. SMS alerts to the admin
The main admin (Janak Pandya, +919223582858, editable in Admin → Settings) gets an SMS when a customer makes a booking request and another when the payment is received and the booking is confirmed. Create a Twilio account, buy/verify a sender, and set `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM` (or `TWILIO_MESSAGING_SERVICE_SID`). **For Indian numbers you must register the sender ID and message templates under TRAI DLT** (your SMS provider guides this); until then messages may be blocked. Without these variables the SMS is only recorded in the database, not sent.

## 5. Google sign-in
1. console.cloud.google.com → create a project → *APIs & Services* → *OAuth consent screen* (External; app name SarveSukhinah; add your domain, privacy-policy and terms links; publish to production).
2. *Credentials* → *Create credentials* → *OAuth client ID* → *Web application*. Authorised redirect URIs: `https://yourdomain/api/auth/callback/google` (and `http://localhost:3000/api/auth/callback/google` for testing).
3. Set `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`. The "Continue with Google" buttons appear on Sign in and Register (as customer or pandit).
4. A Google sign-in creates the account on first use and then emails the one-time code to that Gmail address before opening a session.

## 6. Business items only you can settle
- Admin → Settings: registered address, CIN, GSTIN, support email, grievance officer, tick *details confirmed*; platform fee %, tax %, **USD and GBP exchange rates**; pandit subscription prices.
- Admin → Legal: have a lawyer review the nine legal templates, fill the `[[ … ]]` gaps, then publish. Charity & Seva needs a decision on who receives the funds (a trust / Section 8 company), tax status and FCRA for foreign contributions. See `docs/LEGAL_REVIEW.md`.
- Admin → Festival invitations: enter and confirm each festival date from a panchang and pick suggested ceremonies. Customers are subscribed by default (they can turn it off); the emails carry the SarveSukhinah name, a *Book now* link and a one-click unsubscribe. Have the consent wording checked for India (DPDP), the UK and the US.
- Onboard real pandits (Admin → Providers); only approved, subscribed pandits appear.
- Remove all test data; rotate any key that was ever pasted into a chat or committed.

## 7. Launch order
Staging with live-mode Stripe keys and a tiny amount → soft launch to a few real customers and pandits → watch Admin → Payments and the audit log → open up. The first customers should be asked to confirm their email code arrives and that a booking can be paid and refunded.
