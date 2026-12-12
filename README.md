# SarveSukhinah

Marketplace for Hindu ceremonies and verified pandits, operated by Sarve Sukhinah BeHappy Private Limited.
Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind 4 · Prisma 7 · PostgreSQL · Auth.js.

## Run locally
```bash
export PATH=~/.local/node/bin:$PATH      # Node 24 (this machine's user-space install)
npm install
node scripts/dev-db.mjs &                 # local Postgres on :5434 (data in ./.pgdata)
cp .env.example .env                      # then fill in; see docs/ENVIRONMENT.md
npx prisma migrate deploy && npx prisma db seed && npx tsx scripts/seed-legal.mts
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='at-least-12-chars' npx tsx scripts/create-admin.mts
npm run dev
```

## Test
| Command | What it runs |
|---|---|
| `npx tsc --noEmit && npm run lint` | types, lint |
| `npm test` | unit + integration (needs the dev Postgres; files run serially) |
| `RUN_LIVE_LLM=1 npx vitest run tests/assistant.test.ts` | opt-in live OpenAI checks (costs a few cents) |
| `npm run build && npx playwright test` | browser end-to-end (starts its own server on :3100) |

## Documentation
- [Environment variables](docs/ENVIRONMENT.md)
- [Deployment, rollback and recovery](docs/DEPLOYMENT.md)
- [Security and backups](docs/SECURITY.md)
- [Operations and admin manual](docs/OPERATIONS.md)
- [Legal review checklist](docs/LEGAL_REVIEW.md)
- [Launch checklist and status](docs/LAUNCH_CHECKLIST.md)

See **docs/GO_LIVE.md** for the deployment and launch steps, and run `NODE_ENV=production npm run preflight` to see what is still missing.
