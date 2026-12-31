import { NextResponse } from "next/server"
import { z } from "zod"
import { prisma } from "@/lib/db"
import { getPaidPlan } from "@/lib/plans"
import { getShopProduct } from "@/lib/shop-products"
import { getPaynowConfig, initiateMobilePayment, initiateWebPayment, PaynowError } from "@/lib/paynow"
import { newPaymentReference, normalizeZimPhone } from "@/lib/payments"
import { getSiteUrl } from "@/lib/site-url"
import { PAYMENTS_OPEN } from "@/lib/launch"

const checkoutSchema = z.object({
  plan: z.string().optional(),
  product: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(30).optional().default(""),
  method: z.enum(["web", "ecocash", "onemoney"]),
})

const methodLabels = { web: "Paynow (card / other)", ecocash: "EcoCash", onemoney: "OneMoney" } as const

export async function POST(request: Request) {
  if (!PAYMENTS_OPEN) {
    return NextResponse.json({ error: "Payments are not open yet. Joining Christbrand is free." }, { status: 503 })
  }

  const config = getPaynowConfig()
  if (!config) {
    return NextResponse.json(
      { error: "Online payments are not switched on yet. Please contact Christbrand for payment help." },
      { status: 503 }
    )
  }

  const result = checkoutSchema.safeParse(await request.json().catch(() => null))
  if (!result.success) {
    return NextResponse.json({ error: "Please enter your name, a valid email and choose a payment method." }, { status: 400 })
  }

  const { name, email, method } = result.data
  const product = getShopProduct(result.data.product)
  const plan = getPaidPlan(result.data.plan)
  if ((result.data.product !== undefined && (!product || result.data.plan !== undefined)) || (!product && !plan)) {
    return NextResponse.json({ error: "Please select a valid product or paid subscription plan." }, { status: 400 })
  }
  const amount = product?.amountUsd ?? plan!.amountUsd

  const phone = result.data.phone ? normalizeZimPhone(result.data.phone) : null
  if (method !== "web" && !phone) {
    return NextResponse.json({ error: "Please enter your EcoCash or OneMoney number, e.g. 0771234567." }, { status: 400 })
  }

  const reference = newPaymentReference()
  const site = getSiteUrl(request)
  const description = product ? `Christbrand shop: ${product.name} (1 item)` : `Christbrand ${plan!.name} subscription (1 month)`

  const payment = await prisma.payment.create({
    data: {
      reference,
      payerName: name,
      email,
      phone: phone ?? (result.data.phone || null),
      plan: product ? `product:${product.id}` : plan!.id,
      description,
      amount: amount.toFixed(2),
      paymentMethod: methodLabels[method],
      status: "PENDING",
    },
  })

  const base = {
    reference,
    amount,
    additionalInfo: description,
    returnUrl: `${site}/checkout/complete?ref=${encodeURIComponent(reference)}`,
    resultUrl: `${site}/api/payments/paynow/result`,
  }

  try {
    if (method === "web") {
      const { browserUrl, pollUrl } = await initiateWebPayment(config, { ...base, email })
      await prisma.payment.update({ where: { id: payment.id }, data: { pollUrl, paynowStatus: "Created" } })
      return NextResponse.json({ reference, redirectUrl: browserUrl })
    }

    const mobile = await initiateMobilePayment(config, { ...base, email, phone: phone!, method })
    await prisma.payment.update({
      where: { id: payment.id },
      data: { pollUrl: mobile.pollUrl, paynowReference: mobile.paynowReference ?? null, paynowStatus: "Sent" },
    })
    return NextResponse.json({
      reference,
      instructions: mobile.instructions || "Check your phone and enter your PIN to approve the payment.",
    })
  } catch (error) {
    const message = error instanceof PaynowError ? error.message : "Could not reach Paynow."
    console.error(`Paynow checkout failed for ${reference}: ${message}`)
    await prisma.payment.update({ where: { id: payment.id }, data: { status: "REJECTED", paynowStatus: `Error: ${message}`.slice(0, 190) } })
    const friendly = /insufficient/i.test(message)
      ? "Insufficient balance. Please top up and try again."
      : "Paynow couldn't start this payment. Please check your details and try again."
    return NextResponse.json({ error: friendly }, { status: 502 })
  }
}
