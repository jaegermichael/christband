# Decisions

- **12 Dec 2026: Turso (libSQL) for production, not Postgres.** The Turso Vercel integration was already installed (free plan) and the schema is SQLite, so only the Prisma adapter changes. Schema is applied with `scripts/turso-push.mjs` because `prisma db push` can't connect to libSQL.
- **12 Dec 2026: Prayer requests are moderated.** New requests are PENDING and only APPROVED ones are public, so nothing harmful or personal goes live unreviewed. Anonymous requests never show the name publicly.
- **12 Dec 2026: Meta Pixel is env-driven.** The pixel ID must come from ChristBand's own Meta Business account; no ID is hardcoded.
- **12 Dec 2026: Paynow without the SDK.** The protocol is a few form posts plus a SHA512 hash, so `lib/paynow.ts` implements it directly (no extra dependency, easy to audit). `PAYNOW_API_BASE` exists only for testing against a mock.
- **12 Dec 2026: Subscriptions are one-off monthly payments.** Paynow has no recurring billing for mobile money; each payment covers one month and admins activate plans manually from `/admin/payments` for now.
- **12 Dec 2026: Payments are USD only.** A ZiG (ZWG) Paynow integration is separate; add it later if ChristBand wants it.

- 17 Dec 2026: Use deep wine #3A0E2A, burgundy #5E1A44, amber #F2AE1C and blush #FFF7FB. Keep Fraunces, Geist and the cross mark. The hero reuses the existing illustrative worship photograph (public/images/download (1).jpg).

- 17 Dec 2026: Section art in public/images/sections is derived from the original AI-generated Christbrand campaign scenes. Individual card graphics are illustrative. Use client-approved assets for named people, buildings, books or stock items.

- 17 Dec 2026: Use the supplied original transparent Christbrand PNG in public navigation, footer and admin. CSS frames the transparent padding. A white backing keeps the burgundy mark readable on wine surfaces.

- 17 Dec 2026: Hero rotates every 7 seconds. Manual navigation stops rotation. Reduced-motion disables autoplay and transitions. Scroll reveals only enhance content below the first viewport.

- 18 Dec 2026: Retain existing subscription prices and Paynow API flow. Always show the checkout form for review; block payment initiation when credentials are unavailable. Keep manual activation disclosure in the summary. Payment failures ask customers to check debits before retrying.
