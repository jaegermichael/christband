import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/admin-auth"
import { listMembers } from "@/lib/members"

export async function GET() {
  const denied = await requireAdmin()
  if (denied) return denied

  return NextResponse.json({ members: await listMembers() })
}
