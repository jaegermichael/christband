import { randomBytes } from "node:crypto"
import type { Payment as PrismaPayment, PaymentStatus } from "@prisma/client"
import { prisma } from "@/lib/db"
import { getPaynowConfig, isFailedStatus, isPaidStatus, pollPaynow, PaynowError } from "@/lib/paynow"

export type PublicPaymentStatus = "pending" | "paid" | "failed" | "refunded"

export type AdminPayment = {
  id: string
  reference: string
  payerName: string
  email?: string
  phone?: string
  plan?: string
  description?: string
  amount: string
  method: string
  status: PublicPaymentStatus
  paynowStatus?: string
  paynowReference?: string
  createdAt: string
  paidAt?: string
}

const toPublicStatus: Record<PaymentStatus, PublicPaymentStatus> = {
  PENDING: "pending",
  CONFIRMED: "paid",
  REJECTED: "failed",
  REFUNDED: "refunded",
}

export function newPaymentReference() {
  return `CB-${randomBytes(6).toString("hex").toUpperCase()}`
}

// Paynow mobile money expects a local number like 0771234567.
export function normalizeZimPhone(input: string) {
  const digits = input.replace(/[^\d]/g, "")
  if (/^2637\d{8}$/.test(digits)) return `0${digits.slice(3)}`
  if (/^07\d{8}$/.test(digits)) return digits
  if (/^7\d{8}$/.test(digits)) return `0${digits}`
  return null
}

export function toAdminPayment(payment: PrismaPayment): AdminPayment {
  return {
    id: payment.id,
    reference: payment.reference,
    payerName: payment.payerName,
    email: payment.email ?? undefined,
    phone: payment.phone ?? undefined,
    plan: payment.plan ?? undefined,
    description: payment.description ?? undefined,
    amount: payment.amount,
    method: payment.paymentMethod,
    status: toPublicStatus[payment.status],
    paynowStatus: payment.paynowStatus ?? undefined,
    paynowReference: payment.paynowReference ?? undefined,
    createdAt: payment.createdAt.toISOString(),
    paidAt: payment.paidAt?.toISOString(),
  }
}

// Record a status that Paynow has confirmed (hash-verified poll result).
async function applyPaynowStatus(
  payment: PrismaPayment,
  update: { status: string; amount?: string; reference?: string; paynowReference?: string }
) {
  if (update.reference && update.reference !== payment.reference) {
    console.error(`Paynow status reference mismatch for ${payment.reference}: got ${update.reference}`)
    return payment
  }

  let status: PaymentStatus = payment.status
  if (isPaidStatus(update.status)) {
    const paidAmount = Number(update.amount)
    if (update.amount !== undefined && Math.abs(paidAmount - Number(payment.amount)) > 0.001) {
      console.error(`Paynow amount mismatch for ${payment.reference}: expected ${payment.amount}, got ${update.amount}`)
      status = "PENDING"
    } else {
      status = "CONFIRMED"
    }
  } else if (update.status.toLowerCase() === "refunded") {
    status = "REFUNDED"
  } else if (isFailedStatus(update.status)) {
    status = "REJECTED"
  }

  // A confirmed payment can only move to refunded, never back to pending/failed.
  if (payment.status === "CONFIRMED" && status !== "REFUNDED") status = "CONFIRMED"

  return prisma.payment.update({
    where: { id: payment.id },
    data: {
      status,
      paynowStatus: update.status,
      paynowReference: update.paynowReference ?? payment.paynowReference,
      paidAt: status === "CONFIRMED" && !payment.paidAt ? new Date() : payment.paidAt,
    },
  })
}

// Ask Paynow for the latest status of a payment and save it.
export async function refreshPaymentFromPaynow(payment: PrismaPayment) {
  const config = getPaynowConfig()
  if (!config || !payment.pollUrl) return payment
  if (payment.status === "REJECTED" || payment.status === "REFUNDED") return payment

  try {
    const result = await pollPaynow(config, payment.pollUrl)
    return await applyPaynowStatus(payment, result)
  } catch (error) {
    if (error instanceof PaynowError) {
      console.error(`Paynow poll failed for ${payment.reference}: ${error.message}`)
      return payment
    }
    throw error
  }
}

export async function findPaymentByReference(reference: string) {
  return prisma.payment.findUnique({ where: { reference } })
}

export async function listPayments() {
  const payments = await prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 500 })
  return payments.map(toAdminPayment)
}
