import { NextResponse } from "next/server"
import { addPrayer } from "@/lib/prayers"

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const prayer = await addPrayer(id)
  if (!prayer) {
    return NextResponse.json({ error: "Prayer request not found." }, { status: 404 })
  }
  return NextResponse.json({ prayer })
}
