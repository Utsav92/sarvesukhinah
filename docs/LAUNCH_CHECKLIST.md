# Launch checklist and honest status

## Built and tested (locally)
Catalogue, auth and roles, provider onboarding/verification, booking engine (slot holds, quotes, state machine), payments against the **mock** gateway (signed webhooks, idempotency, refunds, ledger, reconciliation), reviews, public pandit pages, admin consoles, AI assistant (live-tested with OpenAI), images (OpenAI live-tested), storage driver layer, SEO, legal-page tooling, CI workflow (written).

## Blocked on external accounts or decisions
- [ ] Domain purchased and DNS pointed; HTTPS (automatic on Vercel).
- [ ] Vercel projects (staging + production) and managed PostgreSQL + private bucket created; env vars set.
- [ ] Razorpay merchant approval; test-mode run of real adapter (**not yet run live**); webhooks registered. Stripe likewise.
- [ ] Resend domain + DNS (SPF/DKIM) and email flows built (verification, reset, booking emails).
- [ ] Sentry/uptime monitoring and alerts.
- [ ] Gemini billing enabled (optional).
- [ ] Rotate keys that appeared in chat.

## Images
- Realistic deity/puja photography: **43 of 183 generated** (hero, all 15 categories, 27 ceremonies) before the OpenAI balance ran out. Re-running `npx tsx scripts/generate-realistic-images.mts` after adding credit generates only the missing slots. Until then those ceremonies show the earlier illustration style.
- 194 approved AI illustrations (hero, 15 categories, 10 cities, 167 ceremonies). Stored via the storage driver; **local disk in dev only** — run `scripts/migrate-storage.mts` against the production bucket before launch or the site will have no images.
- Landmark accuracy (city images) should be checked by a local.

## Decisions needed
- [ ] **Pandit subscription:** confirm GST treatment of the subscription fee (the tax setting is 0% until decided) and issue compliant invoices; decide the refund rule if a paid pandit isn't approved (currently refunded manually via the gateway); decide whether to add auto-debit for the monthly plan.
- [ ] Platform fee %, tax handling, cancellation/refund policy (placeholders in settings).
- [ ] Real descriptions for the ~230 draft services.
- [ ] Real pandits onboarded, verified and priced — **no pandit, price, or review in this build is real.**

## Before public launch (gates)
- [ ] Legal review complete and pages published (LEGAL_REVIEW.md).
- [ ] CI green on `main`; branch protection on.
- [ ] Staging acceptance run: Griha Pravesh in Mumbai, sandbox payment, exactly one confirmed booking, review submitted, admin and provider views correct.
- [ ] Restore test of the production-like backup recorded.
- [ ] Shared-store rate limiting; enforced CSP; account deletion workflow.
- [ ] Private beta with invited customers and verified providers before opening search indexing (`SITE_INDEXING=on`).

## Not claimed
Not deployed. No live payments. No public launch. Pan-India bookability is **not** a claim: only cities with approved providers are shown as available.
