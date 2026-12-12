// Meta (Facebook/Instagram) Pixel helpers. The pixel only loads when
// NEXT_PUBLIC_META_PIXEL_ID is set, so nothing is tracked until ChristBand's own
// pixel ID is added in Vercel.
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || ""

type Fbq = (command: "track" | "trackCustom" | "init", name: string, params?: Record<string, unknown>) => void

export function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window === "undefined" || !META_PIXEL_ID) return
  const fbq = (window as unknown as { fbq?: Fbq }).fbq
  fbq?.("track", name, params)
}
