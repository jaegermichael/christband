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

## 17 Dec 2026: Christbrand visual preview

Applied the Glorious-inspired palette, worship photo hero, white navigation and four homepage shortcuts. Production build, 320 and 375px widths, keyboard menus and shortcut routes verified. Local preview http://127.0.0.1:3017/.

## 17 Dec 2026: Distinct site section artwork

Added 15 optimized illustrations and unique in-site graphics for directory, events, advert, devotional, book and product cards. Checked 14 local routes and 16 distinct image URLs including the existing home hero. Production build and visual checks passed.

## 17 Dec 2026: Hero carousel and site motion

Three hero slides with crossfades, pause and manual controls, focus and hover pause, hidden-tab handling, reduced-motion support. Added route-aware scroll reveals and hover motion. Build passed, manual controls and CTA destinations checked; no overflow at 320/375/1440px and no console errors. Local preview on port 3017.

- 17 Dec 2026: Moved the four-shortcut card fully inside the carousel hero. Build passed and panel containment, carousel control clearance and page widths checked at 320/375/1440px.

- 17 Dec 2026: Tightened hero title and vertical spacing after screenshot feedback. Verified full shortcut panel within a 1366x680 viewport; build passed.

## 18 Dec 2026: Paynow checkout page

Redesigned subscription checkout with selectable EcoCash, OneMoney and Paynow web methods, billing fields, USD order summary, plan change and support links. Controls remain visible when payment configuration is absent, with submission disabled. Added duplicate-submission guard and payment status retry/error handling. Production build passed; browser checked method switching and 320/375/1440px layouts without console errors. Real Paynow credentials and transaction verification remain pending.

- 18 Dec 2026: Replaced checkout method glyphs with original EcoCash, OneMoney and Paynow assets sourced from the Paynow website. Preserved colours/proportions and recorded asset URLs in public/images/payments/SOURCES.md. Production build and logo loading checked.
