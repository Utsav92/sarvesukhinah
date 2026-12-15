# Deployment, rollback and recovery
**Status: nothing has been deployed.** No Vercel project, domain, production database or bucket exists yet. This is the plan and the procedures, not a record.

## Environments
| | Development | Staging | Production |
|---|---|---|---|
| Database | local embedded Postgres | isolated managed DB | managed DB with backups/PITR |
| Payments | mock | Razorpay/Stripe **test** keys | live keys (after merchant approval) |
| Storage | local disk | private bucket | private bucket |
| Data | seed + synthetic | synthetic, labelled staging data | real only |
| `SITE_INDEXING` | unset | unset | `on` |

## First deploy (staging)
1. Create the Vercel project from the GitHub repo; set **Production Branch** = `main`, and use a separate Vercel project (or Preview env) for staging with its own env vars.
2. Create a managed PostgreSQL database and a private S3/R2 bucket; set env vars per `docs/ENVIRONMENT.md`.
3. Run migrations against that database: `DATABASE_URL=… npx prisma migrate deploy`. Seed: `npx prisma db seed && npx tsx scripts/seed-legal.mts`. Create the first admin with `scripts/create-admin.mts`.
4. If you have local images/documents worth keeping: `STORAGE_DRIVER=s3 S3_*=… npx tsx scripts/migrate-storage.mts` (verifies each object by read-back).
5. Deploy, then verify: home loads with images, `/api/auth/session` responds, `/sitemap.xml` lists only published content, `/robots.txt` disallows (staging), a test booking completes with test payments and **exactly one** confirmed booking results.
6. Register payment webhooks (URLs in ENVIRONMENT.md) and send a test event from the gateway dashboard.

## Protecting `main`
Require the `CI` workflow (jobs `test` and `security`) and one review before merge; disallow force-push. Use a Vercel **production environment** with required reviewers for promotion. *(Configured in GitHub/Vercel settings; not set up yet.)*

## Rollback
- **Application:** in Vercel, promote the previous successful deployment (instant). Or `git revert` the merge and let CI redeploy.
- **Database:** migrations are forward-only. Prefer expand/contract changes (add nullable column → deploy code → backfill → later drop) so the previous app version still works with the newer schema. To undo a bad migration: ship a corrective migration; as a last resort restore from backup/PITR to a new database and repoint `DATABASE_URL` (expect to lose data since the restore point; reconcile payments from the gateway dashboard).
- **Payments:** if a deploy breaks webhooks, gateways retry for days; fix, redeploy, and let retries land (processing is idempotent). Then run Admin → Payments → reconciliation.

## Recovery test (do before launch)
Restore the latest backup into a scratch database, point a staging deployment at it, and confirm bookings, ledger and reconciliation look right. Record the date and result here. *(Not yet done.)*
