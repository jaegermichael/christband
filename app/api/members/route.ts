import { NextResponse } from "next/server"
import { z } from "zod"
import { createQuickSignup, normalizeSignupPhone } from "@/lib/members"

const signupSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().max(30),
  type: z.string().max(30).optional(),
})

const memberTypes: Record<string, string> = {
  pastor: "Pastor / Church Leader",
  church: "Church / Congregation",
  advert: "Christian Business Owner",
}

export async function POST(request: Request) {
  const result = signupSchema.safeParse(await request.json().catch(() => null))
  if (!result.success) {
    return NextResponse.json({ error: "Please enter your name and phone number." }, { status: 400 })
  }

  const phone = normalizeSignupPhone(result.data.phone)
  if (!phone) {
    return NextResponse.json({ error: "Please check your phone number, e.g. 077 123 4567." }, { status: 400 })
  }

  try {
    await createQuickSignup({
      name: result.data.name,
      phone,
      memberType: memberTypes[result.data.type ?? ""] ?? "Member",
    })
  } catch (error) {
    console.error("Sign-up could not be saved:", error instanceof Error ? error.message : error)
    return NextResponse.json({ error: "We could not save your details. Please try again." }, { status: 500 })
  }

  // Never echo stored details back to the browser.
  return NextResponse.json({ ok: true }, { status: 201 })
}
