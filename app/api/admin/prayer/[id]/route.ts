import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"
import { updatePrayerStatus, type PrayerStatus } from "@/lib/prayers"

const statuses: PrayerStatus[] = ["pending", "approved", "rejected"]

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin()
  if (denied) return denied

  const { id } = await params
  const body = await request.json().catch(() => null)
  if (!body || !statuses.includes(body.status)) {
    return NextResponse.json({ error: "Invalid prayer status." }, { status: 400 })
  }

  const prayer = await updatePrayerStatus(id, body.status)
  if (!prayer) {
    return NextResponse.json({ error: "Prayer request not found." }, { status: 404 })
  }
  return NextResponse.json({ prayer })
}
