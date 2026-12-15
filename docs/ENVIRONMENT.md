# Environment variables
Never reuse development values in staging or production. Secrets live in the host's secret store (e.g. Vercel project settings), never in git.

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | yes | Managed PostgreSQL. Separate database per environment. |
| `AUTH_SECRET` | yes | 32+ random bytes (`openssl rand -base64 32`). Unique per environment. |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | optional | Enables Google sign-in when both are set. |
| `AUTH_TRUST_HOST` | self-hosting only | Vercel sets the trusted host automatically. |
| `APP_URL` | yes (staging/prod) | Public base URL, no trailing slash. Used for sitemap, canonical and OG URLs, Stripe return URLs. |
| `SITE_INDEXING` | prod only | `on` lets search engines index. Leave unset in dev/staging (robots disallow + noindex). |
| `PAYMENT_PROVIDER` | yes | `mock` (dev/staging only) \| `razorpay` \| `stripe`. |
| `ALLOW_MOCK_PAYMENTS` | no | Leave **unset** in production; the mock gateway refuses to run there otherwise. |
| `MOCK_WEBHOOK_SECRET` | mock only | |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` | when razorpay | Register webhook `POST {APP_URL}/api/webhooks/razorpay`. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | when stripe | Register webhook `POST {APP_URL}/api/webhooks/stripe`. |
| `STORAGE_DRIVER` | yes (staging/prod) | `s3` for any S3-compatible bucket; `local` only in dev (refused in production). |
| `S3_BUCKET`, `S3_REGION`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | when s3 | Private bucket. `S3_ENDPOINT` for Cloudflare R2/MinIO; `S3_REGION=auto` for R2. |
| `OPENAI_API_KEY`, `OPENAI_MODEL`, `OPENAI_IMAGE_MODEL`, `OPENAI_IMAGE_QUALITY` | for assistant / images | Assistant is disabled (honestly) without a key. |
| `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL` | optional | Needs billing enabled on the Google project. |
| `IMAGE_DAILY_CAP` | no | Max generations per 24h (default 20). |
| `CRON_SECRET` | yes | Bearer token for `/api/cron/expire` (Vercel Cron sends it automatically). |
| `RESEND_API_KEY`, `EMAIL_FROM` | **yes for real users** | Sends verification/reset/security emails. Without it, emails go to the dev inbox only. `EMAIL_FROM` like `SarveSukhinah <no-reply@yourdomain>` on a domain verified in Resend. |
| `MFA_ENCRYPTION_KEY` | recommended | 32+ random chars; encrypts 2FA secrets. Falls back to a key derived from `AUTH_SECRET`. Changing it invalidates enrolled 2FA. |
| `REQUIRE_ADMIN_MFA` | no | Default on. `false` only for local/CI. |
| `REQUIRE_EMAIL_VERIFICATION` | no | Default on. `false` only for local/CI. |
| `ALLOW_DEV_OUTBOX` | no | `true` exposes `/dev/outbox` (admins only in production). Staging only; never on a public site with real users. |
| `DEV_OUTBOX_PUBLIC` | no | `true` lets anyone read `/dev/outbox` in a production build. **Local preview only.** |
| `LOGIN_IP_LIMIT`, `DISABLE_BREACH_CHECK` | no | Test/CI overrides. Never set in production. |
| `SENTRY_DSN` | not wired yet | Error monitoring is not implemented in this version. |

### Google sign-in
Google Cloud Console → APIs & Services → Credentials → OAuth client ID (Web). Authorised redirect URI: `{APP_URL}/api/auth/callback/google`. Put the client ID/secret in `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`; the "Continue with Google" button then appears. Only Google-verified emails are accepted.
