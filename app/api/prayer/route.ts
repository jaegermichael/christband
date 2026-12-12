import { NextResponse } from "next/server"
import { z } from "zod"
import { createPrayerRequest, listApprovedPrayers } from "@/lib/prayers"

export const dynamic = "force-dynamic"

const prayerSchema = z.object({
  name: z.string().trim().max(80).optional().default(""),
  city: z.string().trim().min(1).max(60),
  request: z.string().trim().min(10).max(1500),
  anonymous: z.boolean().optional().default(false),
  // Honeypot: real visitors never see or fill this field.
  website: z.string().optional(),
})

export async function GET() {
  return NextResponse.json({ prayers: await listApprovedPrayers() })
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const result = prayerSchema.safeParse(body)

  if (!result.success) {
    return NextResponse.json(
      { error: "Please choose your city and write a prayer request of at least 10 characters." },
      { status: 400 }
    )
  }

  // Quietly accept bot submissions without saving them.
  if (result.data.website) {
    return NextResponse.json({ ok: true }, { status: 201 })
  }

  const anonymous = result.data.anonymous || !result.data.name
  await createPrayerRequest({
    name: result.data.name || "Anonymous",
    city: result.data.city,
    request: result.data.request,
    anonymous,
  })

  return NextResponse.json({ ok: true }, { status: 201 })
}
