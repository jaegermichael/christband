"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2, XCircle, Smartphone } from "lucide-react"
import { trackEvent } from "@/lib/meta-pixel"

type Status = "pending" | "paid" | "failed" | "refunded" | "notfound" | "error"

type PaymentInfo = {
  reference: string
  status: Exclude<Status, "notfound" | "error">
  amount: string
  plan?: string
  description?: string
}

const POLL_INTERVAL_MS = 4000
const MAX_WAIT_MS = 5 * 60 * 1000

export function PaymentStatusCard({ reference, instructions }: { reference: string; instructions?: string }) {
  const [status, setStatus] = useState<Status>(reference ? "pending" : "notfound")
  const [info, setInfo] = useState<PaymentInfo | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const tracked = useRef(false)

  useEffect(() => {
    if (!reference) return
    setTimedOut(false)
    setStatus("pending")
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const started = Date.now()

    const check = async () => {
      const response = await fetch(`/api/payments/${encodeURIComponent(reference)}`, { cache: "no-store" }).catch(() => null)
      if (cancelled) return

      if (!response) {
        setStatus("error")
      } else if (response.status === 404) {
        setStatus("notfound")
        return
      } else if (response.ok) {
        const data = (await response.json().catch(() => null)) as PaymentInfo | null
        if (!data || !["pending", "paid", "failed", "refunded"].includes(data.status)) {
          setStatus("error")
          if (Date.now() - started > MAX_WAIT_MS) setTimedOut(true)
          else timer = setTimeout(check, POLL_INTERVAL_MS)
          return
        }
        if (cancelled) return
        setInfo(data)
        setStatus(data.status)
        if (data.status !== "pending") return
      } else {
        setStatus("error")
      }

      if (Date.now() - started > MAX_WAIT_MS) {
        setTimedOut(true)
        return
      }
      timer = setTimeout(check, POLL_INTERVAL_MS)
    }

    check()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [reference, attempt])

  useEffect(() => {
    if (status === "paid" && info && !tracked.current) {
      tracked.current = true
      trackEvent("Purchase", { value: Number(info.amount), currency: "USD", content_name: info.description })
    }
  }, [status, info])

  const productId = info?.plan?.startsWith("product:") ? info.plan.slice("product:".length) : undefined
  const card = "rounded-2xl border border-[#E9D6E0] bg-white p-8 text-center shadow-sm"

  if (status === "paid") {
    return (
      <div className={card} role="status">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 font-serif text-2xl font-bold text-[#3A0E2A]">Payment received</h2>
        <p className="mt-3 text-[#7A5A6D]">
          Thank you. Your payment of ${info?.amount} for {info?.description ?? "your subscription"} was successful.
          {productId ? "Keep your reference so Christbrand can arrange fulfilment of your order." : "The Christbrand team will activate your plan and contact you."}
        </p>
        <p className="mt-2 text-xs text-[#7A5A6D]">Reference: {reference}</p>
        <Link href="/" className="mt-6 inline-block rounded-xl bg-gradient-to-r from-[#5E1A44] to-[#5E1A44] px-6 py-3 text-sm font-semibold text-white">
          Back to Home
        </Link>
      </div>
    )
  }

  if (status === "failed" || status === "refunded") {
    return (
      <div className={card} role="alert">
        <XCircle className="mx-auto h-14 w-14 text-red-600" aria-hidden="true" />
        <h2 className="mt-4 font-serif text-2xl font-bold text-[#3A0E2A]">
          {status === "refunded" ? "Payment refunded" : "Payment not completed"}
        </h2>
        <p className="mt-3 text-[#7A5A6D]">
          {status === "refunded"
            ? "This payment was refunded by Paynow."
            : "This payment could not be confirmed. If your wallet or bank shows a debit, contact Christbrand with your reference before trying again."}
        </p>
        <Link
          href={productId ? `/checkout?product=${encodeURIComponent(productId)}` : info?.plan ? `/checkout?plan=${info.plan}` : "/subscriptions"}
          className="mt-6 inline-block rounded-xl bg-gradient-to-r from-[#5E1A44] to-[#5E1A44] px-6 py-3 text-sm font-semibold text-white"
        >
          Try again
        </Link>
      </div>
    )
  }

  if (status === "notfound") {
    return (
      <div className={card}>
        <h2 className="font-serif text-2xl font-bold text-[#3A0E2A]">Payment not found</h2>
        <p className="mt-3 text-[#7A5A6D]">We couldn't find this payment. If money was taken, contact Christbrand on WhatsApp with your Paynow receipt.</p>
        <Link href="/subscriptions" className="mt-6 inline-block text-sm font-semibold text-[#5E1A44] underline-offset-4 hover:underline">
          View subscription plans
        </Link>
      </div>
    )
  }

  return (
    <div className={card} role="status" aria-live="polite">
      {instructions ? (
        <Smartphone className="mx-auto h-14 w-14 text-[#5E1A44]" aria-hidden="true" />
      ) : (
        <Loader2 className="mx-auto h-14 w-14 animate-spin text-[#5E1A44] motion-reduce:animate-none" aria-hidden="true" />
      )}
      <h2 className="mt-4 font-serif text-2xl font-bold text-[#3A0E2A]">
        {instructions ? "Approve the payment on your phone" : "Confirming your payment..."}
      </h2>
      {instructions && <p className="mt-3 text-[#7A5A6D]">{instructions}</p>}
      <p className="mt-3 text-sm text-[#7A5A6D]">
        {timedOut
          ? "This is taking longer than usual. If you approved the payment, it will be confirmed shortly; you can refresh this page to check again."
          : status === "error"
            ? "Having trouble reaching the server. We'll keep trying..."
            : "This page updates automatically. Please don't close it."}
      </p>
      <p className="mt-2 break-all text-xs text-[#7A5A6D]">Reference: {reference}</p>
      {(timedOut || status === "error") && <button type="button" onClick={() => setAttempt((value) => value + 1)} className="mt-5 rounded-lg bg-secondary px-5 py-3 text-sm font-bold text-secondary-foreground">Check payment again</button>}
    </div>
  )
}
