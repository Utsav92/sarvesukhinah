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

## Licence
The source code is released under the [MIT Licence](LICENSE). Third-party material keeps its own licence:
the 3D & VR viewer in `public/3d-vr` is MIT, by Aman Anand Rai (see `public/3d-vr/LICENSE` and `NOTICE.txt`);
the Treasure texts in `data/` and `public/treasure/` are openly licensed sources, each credited in its own record;
the satellite imagery is NASA Blue Marble (public domain). The Sacred Echoes audio files are not included in this repository.
The star catalogues, textures and models in `public/sky/` (used by the Astrology page) come from Gaia Sky datasets, ESA and other sources; they keep their own licences and are not covered by the MIT Licence.
