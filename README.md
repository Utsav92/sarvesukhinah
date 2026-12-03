# SarveSukhinah

Website for Hindu pujas and ceremonies with Shri Janak Pandya, operated by Sarve Sukhinah BeHappy Private Limited.
Live at https://www.sarvesukhinah.com

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind 4 · Prisma 7 · PostgreSQL · Auth.js.

## Run locally
Needs Node 24. Create a `.env` file with `DATABASE_URL`, `AUTH_SECRET` and `MFA_ENCRYPTION_KEY`.

```bash
npm install
npm run db:dev &                          # local Postgres on :5434
npx prisma migrate deploy && npx tsx scripts/import-content.mts
npm run dev
```

Catalogue pictures and price figures are not included in this repository.

## Rights
No licence is granted. Code, text, images and branding are all rights reserved.
City names come from GeoNames (CC BY 4.0).
