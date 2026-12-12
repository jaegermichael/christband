import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"
import { listAllPrayers } from "@/lib/prayers"

export async function GET() {
  const denied = await requireAdmin()
  if (denied) return denied

  return NextResponse.json({ prayers: await listAllPrayers() })
}
