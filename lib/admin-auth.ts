import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "@/lib/admin-session"

// Second line of defence for admin API routes. proxy.ts already blocks
// unauthenticated /api/admin/* requests; this check keeps each route safe even
// if the proxy matcher changes.
export async function requireAdmin() {
  const store = await cookies()
  const ok = await verifyAdminSessionToken(store.get(ADMIN_SESSION_COOKIE)?.value)
  return ok ? null : NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}
