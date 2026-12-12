import { NextResponse } from "next/server"
import { getPaynowConfig, parsePaynowMessage, verifyPaynowHash } from "@/lib/paynow"
import { findPaymentByReference, refreshPaymentFromPaynow } from "@/lib/payments"

// Paynow posts status updates here (resulturl). We verify the hash, then poll
// Paynow ourselves to confirm the status before recording it, as Paynow advises.
export async function POST(request: Request) {
  const config = getPaynowConfig()
  if (!config) return NextResponse.json({ error: "Paynow not configured." }, { status: 503 })

  const entries = parsePaynowMessage(await request.text())
  if (!verifyPaynowHash(entries, config.integrationKey)) {
    console.error("Rejected Paynow status update with an invalid hash.")
    return NextResponse.json({ error: "Invalid hash." }, { status: 400 })
  }

  const reference = entries.find(([key]) => key === "reference")?.[1]
  const payment = reference ? await findPaymentByReference(reference) : null
  if (!payment) {
    // Acknowledge so Paynow stops retrying; nothing to update.
    console.error(`Paynow status update for unknown reference: ${reference}`)
    return NextResponse.json({ ok: true })
  }

  await refreshPaymentFromPaynow(payment)
  return NextResponse.json({ ok: true })
}
