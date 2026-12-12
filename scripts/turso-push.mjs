// Apply prisma/schema.prisma to the Turso database named in TURSO_DATABASE_URL.
// Prisma's `db push` can't talk to libSQL directly, so this diffs the live
// database against the schema and runs the resulting SQL.
//   node --env-file=.env scripts/turso-push.mjs           (apply)
//   node --env-file=.env scripts/turso-push.mjs --dry-run (print SQL only)
// Runs automatically in `npm run build`; it does nothing when TURSO_DATABASE_URL
// is not set (local builds). Destructive changes (DROP ...) are refused unless
// ALLOW_DESTRUCTIVE_SCHEMA=1, so a build can never silently delete data.
import { execFileSync } from "node:child_process"
import { mkdtempSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createClient } from "@libsql/client"

const url = process.env.TURSO_DATABASE_URL
if (!url) {
  console.log("turso-push: TURSO_DATABASE_URL not set, skipping (local build).")
  process.exit(0)
}

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })

// Copy the live schema into a temporary SQLite file so Prisma can diff against it.
const dir = mkdtempSync(join(tmpdir(), "turso-push-"))
const snapshot = join(dir, "live.db")
const { default: Database } = await import("better-sqlite3")
const local = new Database(snapshot)
const tables = await client.execute(
  "SELECT sql FROM sqlite_master WHERE sql IS NOT NULL AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_litestream%' AND name NOT LIKE 'libsql_%'"
)
for (const row of tables.rows) local.exec(String(row.sql))
local.close()

const sql = execFileSync(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["prisma", "migrate", "diff", "--from-config-datasource", "--to-schema", "prisma/schema.prisma", "--script"],
  {
    encoding: "utf8",
    shell: process.platform === "win32",
    // prisma.config.ts reads DATABASE_URL, so point it at the snapshot copy.
    env: { ...process.env, DATABASE_URL: `file:${snapshot.replace(/\\/g, "/")}` },
    stdio: ["ignore", "pipe", "inherit"],
  }
)
rmSync(dir, { recursive: true, force: true })

const statements = sql
  .split(/;\s*\n/)
  .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
  .filter(Boolean)

if (statements.length === 0) {
  console.log("Turso database already matches the Prisma schema.")
  process.exit(0)
}

const destructive = statements.filter((s) => /\b(DROP|DELETE)\b/i.test(s) && !/^DROP INDEX/i.test(s))
if (destructive.length > 0 && process.env.ALLOW_DESTRUCTIVE_SCHEMA !== "1") {
  console.error("turso-push: refusing destructive schema change(s):\n" + destructive.join(";\n"))
  console.error("Review them, back up the database, then rerun with ALLOW_DESTRUCTIVE_SCHEMA=1.")
  process.exit(1)
}

if (process.argv.includes("--dry-run")) {
  console.log(statements.join(";\n\n") + ";")
  process.exit(0)
}

await client.batch(statements, "write")
console.log(`Applied ${statements.length} statement(s) to Turso.`)
