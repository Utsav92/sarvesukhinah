// Starts a local development PostgreSQL (data in ./.pgdata). Dev only — never production.
import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";

const dir = new URL("../.pgdata", import.meta.url).pathname;
const fresh = !fs.existsSync(dir + "/PG_VERSION");
const pg = new EmbeddedPostgres({ databaseDir: dir, user: "panditseva", password: "panditseva", port: 5434, persistent: true });
if (fresh) await pg.initialise();
await pg.start();
if (fresh) await pg.createDatabase("panditseva");
console.log("Dev Postgres ready: postgresql://panditseva:panditseva@localhost:5434/panditseva");
process.on("SIGINT", async () => { await pg.stop(); process.exit(0); });
process.on("SIGTERM", async () => { await pg.stop(); process.exit(0); });
setInterval(() => {}, 1 << 30);
