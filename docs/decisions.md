# Decisions

- **12 Dec 2026: Turso (libSQL) for production, not Postgres.** The Turso Vercel integration was already installed (free plan) and the schema is SQLite, so only the Prisma adapter changes. Schema is applied with `scripts/turso-push.mjs` because `prisma db push` can't connect to libSQL.
- **12 Dec 2026: Prayer requests are moderated.** New requests are PENDING and only APPROVED ones are public, so nothing harmful or personal goes live unreviewed. Anonymous requests never show the name publicly.
- **12 Dec 2026: Meta Pixel is env-driven.** The pixel ID must come from ChristBand's own Meta Business account; no ID is hardcoded.
