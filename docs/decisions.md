# Decisions

- **12 Dec 2026: Turso (libSQL) for production, not Postgres.** The Turso Vercel integration was already installed (free plan) and the schema is SQLite, so only the Prisma adapter changes. Schema is applied with `scripts/turso-push.mjs` because `prisma db push` can't connect to libSQL.
- **12 Dec 2026: Prayer requests are moderated.** New requests are PENDING and only APPROVED ones are public, so nothing harmful or personal goes live unreviewed. Anonymous requests never show the name publicly.
- **12 Dec 2026: Meta Pixel is env-driven.** The pixel ID must come from ChristBand's own Meta Business account; no ID is hardcoded.
- **12 Dec 2026: Paynow without the SDK.** The protocol is a few form posts plus a SHA512 hash, so `lib/paynow.ts` implements it directly (no extra dependency, easy to audit). `PAYNOW_API_BASE` exists only for testing against a mock.
- **12 Dec 2026: Subscriptions are one-off monthly payments.** Paynow has no recurring billing for mobile money; each payment covers one month and admins activate plans manually from `/admin/payments` for now.
- **12 Dec 2026: Payments are USD only.** A ZiG (ZWG) Paynow integration is separate; add it later if ChristBand wants it.
