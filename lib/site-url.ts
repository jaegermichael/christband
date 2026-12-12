// Absolute site URL for links Paynow calls back to. Prefer an explicit SITE_URL,
// then Vercel's production domain, then the incoming request's origin.
export function getSiteUrl(request: Request) {
  const explicit = process.env.SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, "")
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  return new URL(request.url).origin
}
