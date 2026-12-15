# Go-live runbook (in this order)

Each step says who does it. Nothing here is skipped by the code: `NODE_ENV=production npm run preflight` (also run by `scripts/golive-env.sh`) lists what is still missing.

## 1. Company details and rates (you, in the site) — before anything public
Admin → Settings:
- Registered address and support email, then tick **details confirmed** (preflight: "Company details confirmed").
- CIN and GSTIN if you have them (optional, a warning only).
- **USD and GBP exchange rates** (they still hold placeholder values) and the **tax rate**.
- Admin SMS number is already set; alerts email goes to the admin alert email.

## 2. Festival dates (you, in the site)
Admin → Festival invitations. Every festival already carries a **proposed, unconfirmed** date from the calendar engine (`docs/FESTIVAL_DATES_PROPOSED.md`). It can be a day off. Check each against an official panchang, correct it, tick **Confirmed**. No invitation or weekly digest ever uses an unconfirmed date.

## 3. Domain (you: Vercel dashboard + GoDaddy)
1. Vercel → project **sarvesukhinah** → Settings → Domains → add `sarvesukhinah.com` (make it the primary, no redirect) and `www.sarvesukhinah.com` (redirect to the main one).
2. GoDaddy → DNS for sarvesukhinah.com: **replace** the old Firebase A record for `@` with the A record Vercel shows (normally `76.76.21.21`); add the `www` CNAME Vercel shows (normally `cname.vercel-dns.com`). **Keep** the Resend records (`resend._domainkey` TXT, `send`, `rsend`).
3. Wait until Vercel shows both domains as valid (a few minutes to an hour).
4. Then the app addresses change (step 4 does this): `APP_URL` and `AUTH_URL` = `https://sarvesukhinah.com`, and these must be updated at the providers:
   - Google Cloud → OAuth client → Authorised redirect URIs: add `https://sarvesukhinah.com/api/auth/callback/google`.
   - Razorpay webhook (live): `https://sarvesukhinah.com/api/webhooks/razorpay`.

## 4. Razorpay live mode (you, then the script)
1. Razorpay dashboard: finish account activation (KYC). For customers in the US and UK, request **International payments** (Account & Settings → International payments); INR works without it.
2. Switch the dashboard to **Live** mode → API keys → generate the key. Keep the Key ID and Key Secret.
3. Webhooks (Live) → add `https://sarvesukhinah.com/api/webhooks/razorpay` with a **new** secret (24+ random characters, no look-alike letters), events `payment.captured`, `payment.failed`, `refund.processed`.
4. In your own Terminal run `bash scripts/golive-env.sh`. It asks for the domain and the live values (hidden input, never printed), sets the Vercel production variables, redeploys and runs the preflight. It will not start unless you type `GOLIVE`.
5. Test with a real **₹100 token** from your own account, then refund it from Admin → Payments (or Razorpay) and check the books reconcile.
Also: delete the old Stripe test webhook in Stripe and rotate/delete every key that was pasted into chat (OpenAI, Gemini, Stripe, Twilio, Google client secret, Resend, the Razorpay test keys).

## 5. Open the site to the public (you; the last step)
The site is behind Vercel's login wall (Deployment Protection) and set to **noindex**.
1. Vercel → project → Settings → **Deployment Protection** → set **Vercel Authentication** to **Disabled** for Production (keep it for Preview deployments). Save.
   (API alternative, using a token from your own account: `curl -X PATCH "https://api.vercel.com/v9/projects/<projectId>?teamId=<teamId>" -H "Authorization: Bearer $VERCEL_TOKEN" -H "Content-Type: application/json" -d '{"ssoProtection":null}'`.)
2. Let search engines in: add the production variable `SITE_INDEXING=on` (the site is `noindex` and `Disallow: /` in robots.txt otherwise), redeploy, and check `https://sarvesukhinah.com/robots.txt` lists a sitemap.
3. Verify from a logged-out private window: home page, a ceremony page with its image, `/pandit-registration-form.pdf`, sign-up with Google and with email, a ₹100 test booking.
4. Staging (`*.vercel.app` addresses) keeps `noindex` automatically: the setting is per environment.

## Not code, still required before real money
- Lawyer review of the nine legal pages, **especially Charity & Seva** (tax status, receiving entity, FCRA). Do not take donations before that.
- Twilio: upgrade, buy a sending number (India: DLT registration), set `TWILIO_FROM`.
- Vercel Blob store unblocked (or a Pro plan), so pandit form uploads and the tracking sheet work.
