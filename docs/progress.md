# Progress

## 12 Dec 2026: launch blockers before Meta ads (Jaeger Media)
Context: ChristBand revived Nov 2026; client wants the platform ready to advertise (contract Mon 14 Dec).

Done in this pass:
- Production database: Prisma now uses a hosted Turso (libSQL) database when `TURSO_DATABASE_URL` is set; local dev keeps the SQLite file. Membership sign-ups previously failed on Vercel (`/api/members` 500) because SQLite files can't persist there.
- Admin logins moved from a temporary JSON file to the `AdminUser` table (owner account created from `ADMIN_EMAIL` / `ADMIN_PASSWORD`).
- Member list is admin-only: `GET /api/members` removed; list served from `GET /api/admin/members` with a session check in the route as well as `proxy.ts`.
- Prayer requests are saved (`POST /api/prayer`), moderated in `/admin/prayer`, and only approved ones show on the Prayer Wall. The eight invented sample prayers were removed.
- Meta Pixel added (off until `NEXT_PUBLIC_META_PIXEL_ID` is set). Events: PageView, CompleteRegistration (membership), Lead (prayer request).
- Seed script fixed for Prisma 7 (adapter, no `skipDuplicates`).

Still demo / not done (see known-issues.md).

## 12 Dec 2026: Paynow subscriptions
- Checkout at `/checkout?plan=standard|premium` (prices from `lib/plans.ts`, matching the published $5 / $15; server never trusts a price from the browser).
- Methods: EcoCash and OneMoney (Paynow express checkout, prompt on the phone) and Paynow's own page (card/other).
- `lib/paynow.ts` implements Paynow's protocol directly (hash checked against Paynow's worked example). Result URL `/api/payments/paynow/result` verifies the hash, then polls Paynow to confirm before recording; amounts are checked against the stored payment.
- `/checkout/complete?ref=` and the inline phone flow poll `/api/payments/[reference]` until paid/failed.
- `/admin/payments` now lists real payments (totals, filters, search); the demo rows were removed.
- Pixel events: InitiateCheckout, Purchase (value, USD).
- Subscriptions page copy corrected: USD only, one month per payment, no auto-renewal, no ZiG claim.
- Tested locally against a mock Paynow (`../mock-paynow.mjs`, outside the repo) using Paynow's test-mode numbers: paid, cancelled, insufficient balance, forged webhook, price tampering.
- Not tested against the real Paynow yet: needs ChristBand's Integration ID + Key.
