# Security and backups

## Account security (implemented, tested)
- **One-time login tickets.** Auth.js's public endpoint accepts only a short-lived, single-use ticket that our login action issues *after* it checks rate limits, lockout and the second factor. Posting an email+password straight to `/api/auth/callback/credentials` creates no session (E2E).
- **Lockout:** 5 wrong passwords (or wrong 2FA codes) lock the account for 15 min, doubling each further failure up to 24 h. A locked account and a wrong password return the *same* message.
- **No account enumeration:** same response/time for unknown emails (a dummy bcrypt compare always runs), for registration of an existing email (owner gets a notice email instead), and for password-reset requests.
- **Shared rate limiting** in PostgreSQL (atomic), per IP and per account, for login, registration, reset, re-authentication and the assistant. Holds across serverless instances.
- **Passwords:** 10–128 chars, common-password list, no email/name inside, plus a **breached-password check** via the Pwned Passwords range API (k-anonymity: only 5 hash characters leave the server; fails open if unreachable). bcrypt cost 12.
- **Email confirmation** (24 h, single-use, confirm button so mail scanners can't consume it) is required before booking, cart submission, payment, or submitting a pandit profile for review.
- **Password reset** (1 h, single-use, older links voided, weak passwords don't burn the link). Resets, password changes, and turning 2FA off **revoke every session** (`sessionVersion` is checked on every request).
- **Two-factor (TOTP, RFC 6238, verified against the RFC test vectors):** secrets encrypted at rest (AES-256-GCM), replay-protected, 8 single-use hashed backup codes, re-authentication to change it. **Required for administrators** (`REQUIRE_ADMIN_MFA`).
- **Security history** per account (sign-ins, failures, lockouts, password/2FA changes) with IPs truncated; emails on password/2FA changes.
- Honeypot field on registration. Open-redirect-safe `next` parameter.

### Not covered / do next
- **Email delivery needs a provider:** set `RESEND_API_KEY` + `EMAIL_FROM` and verify your sending domain. Until then emails go to the dev inbox (`/dev/outbox`) and **real customers cannot receive verification or reset links**.
- Google sign-in: add `AUTH_GOOGLE_ID/SECRET` (below). Phone OTP needs an SMS provider (not built). No CAPTCHA (add Cloudflare Turnstile before public launch if you see bot signups).
- No new-device alerts, no WebAuthn/passkeys, no account deletion or data export yet.
- Suspicious-login detection is limited to rate limits and lockout.

## Implemented (verified by tests where noted)
- Auth.js sessions (JWT, 7 days); role re-read from the database on every request, so removals take effect (E2E).
- Server-side role checks on every protected page/action; customers get `/forbidden` on admin and provider areas (E2E).
- Passwords: bcrypt cost 12, min length 10. Login/registration rate-limited (in-memory; see gaps). Generic error on duplicate email.
- Verification documents: content-sniffed (a script renamed `.pdf` is refused), 5 MB cap, stored privately, admin-only access, every view audit-logged (unit + E2E).
- Payments: card data never touches our servers; webhooks verified by HMAC over the raw body with constant-time compare; event id uniqueness; amount/currency verified before confirming; idempotent under concurrent duplicates; late/duplicate payments auto-refunded (integration tests).
- Booking integrity: row-locked slot reservation, capacity enforced, idempotency keys, compare-and-set state transitions (concurrency tests).
- AI assistant: no write tools (no book/pay/refund/cancel); identity from session; strict tool-argument validation; clients cannot inject system turns; other users' bookings indistinguishable from nonexistent (tests incl. live model).
- Public images served only when admin-approved; pending assets return 404 to the public (E2E).
- Headers: nosniff, frame-deny, referrer policy, permissions policy, HSTS (production), **CSP in report-only**.
- CI: type check, lint, tests, build, migration drift check, `npm audit` (high), gitleaks secret scan. *(Workflow written; not yet run on GitHub.)*

## Known gaps — fix before public launch
- **CSP is report-only.** Move to an enforced, nonce-based policy.
- **Email provider not configured** (see Account security above).
- **No error monitoring or alerting** (Sentry not wired). **No uptime checks.**
- Account deletion/data-export workflow and retention jobs are not implemented.
- Document/image storage encryption relies on the bucket's server-side encryption; enable it and block public access.
- API keys used during development were pasted into a chat transcript: **rotate** the OpenAI and Gemini keys.

## Backups
- Use a managed PostgreSQL with automated daily backups and point-in-time recovery; keep at least 7–30 days.
- Enable bucket versioning for the document/image bucket.
- Test restores on a schedule (see DEPLOYMENT.md). A backup that has never been restored is unverified.
- Reconcile against the payment gateway dashboard after any incident.
