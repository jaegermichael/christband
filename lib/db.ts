import { PrismaClient } from "@prisma/client"
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3"
import { PrismaLibSql } from "@prisma/adapter-libsql"

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient
}

// Production (Vercel) uses a hosted Turso/libSQL database, because the serverless
// file system is read-only and wiped between requests. Local development keeps
// using a SQLite file through better-sqlite3.
function createAdapter() {
  const tursoUrl = process.env.TURSO_DATABASE_URL
  if (tursoUrl) {
    return new PrismaLibSql({ url: tursoUrl, authToken: process.env.TURSO_AUTH_TOKEN })
  }

  if (process.env.VERCEL) {
    throw new Error("TURSO_DATABASE_URL must be set on Vercel. A local SQLite file cannot persist there.")
  }

  return new PrismaBetterSqlite3({ url: process.env.DATABASE_URL || "file:./dev.db" })
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter: createAdapter() })

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma
}
