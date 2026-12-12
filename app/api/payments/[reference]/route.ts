import { NextResponse } from "next/server"
import { findPaymentByReference, refreshPaymentFromPaynow, toAdminPayment } from "@/lib/payments"

export const dynamic = "force-dynamic"

// Public status check for the checkout pages. The reference is random and only
// known to the payer; the reply contains no personal details.
export async function GET(_request: Request, { params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params
  let payment = await findPaymentByReference(reference)
  if (!payment) {
    return NextResponse.json({ error: "Payment not found." }, { status: 404 })
  }

  if (payment.status === "PENDING") {
    payment = await refreshPaymentFromPaynow(payment)
  }

  const view = toAdminPayment(payment)
  return NextResponse.json({
    reference: view.reference,
    status: view.status,
    amount: view.amount,
    plan: view.plan,
    description: view.description,
  })
}
