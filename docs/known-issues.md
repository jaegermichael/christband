# Known issues

- Directories (churches, pastors, businesses, events, organisations, shop, books, devotionals) are hardcoded sample data in the page files, not the database.
- Admin churches, pastors, adverts and payments pages only change React state; nothing is saved. Admin sidebar pending counts (members, churches, pastors, adverts) and dashboard stats are hardcoded numbers.
- Subscriptions take Paynow payments once PAYNOW_INTEGRATION_ID/KEY are set (until then checkout shows a WhatsApp fallback). Paid plans are not yet linked to member accounts: admins see payments in /admin/payments and activate manually. Shop/cart and adverts still don't take payments.
- Homepage growth chart uses demo data.
- Contact page has no form; `info@christbrand.co.zw` not confirmed. Privacy page still notes missing official email/website, and doesn't yet mention the Meta Pixel.
- No Open Graph image, sitemap or robots file.
- About a dozen extra Vercel projects (christband-xxxx) are linked to this repo and build on every push. Only the `christband` project serves christband.vercel.app.
- `npm install` on Windows may skip `@next/swc-win32-x64-msvc` (lockfile made on another OS); install it explicitly if `next dev` hangs on "Downloading swc package".
