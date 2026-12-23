"use client"

import { useRef, useState, type FormEvent } from "react"
import Link from "next/link"
import Image from "next/image"
import { Lock } from "lucide-react"
import { trackEvent } from "@/lib/meta-pixel"
import { formatUsd } from "@/lib/plans"
import { PaymentStatusCard } from "@/components/checkout/payment-status"

type Method = "ecocash" | "onemoney" | "web"

const methods: { id: Method; label: string; hint: string; logo: string }[] = [
  { id: "ecocash", label: "EcoCash", hint: "Approve on your phone", logo: "/images/payments/ecocash.png" },
  { id: "onemoney", label: "OneMoney", hint: "Approve on your phone", logo: "/images/payments/onemoney.png" },
  { id: "web", label: "Card / other", hint: "Pay on Paynow's secure page", logo: "/images/payments/paynow.svg" },
]

const inputClass =
  "w-full rounded-xl border border-[#E8D4E0] bg-white px-4 py-2.5 text-sm text-[#3A0E2A] outline-none placeholder:text-[#7A5A6D]/60 focus:border-[#5E1A44] focus:ring-1 focus:ring-[#5E1A44]"

export function CheckoutForm({
  plan,
  paymentsEnabled,
  productId,
  productImage,
}: {
  plan: { id: string; name: string; amountUsd: number; period: string }
  paymentsEnabled: boolean
  productId?: string
  productImage?: string
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", method: "ecocash" as Method })
  const inFlight = useRef(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState<{ reference: string; instructions: string } | null>(null)

  const needsPhone = form.method !== "web"

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!paymentsEnabled || inFlight.current) return
    inFlight.current = true
    setError("")
    setSubmitting(true)
    trackEvent("InitiateCheckout", { value: plan.amountUsd, currency: "USD", content_name: productId ? plan.name : `${plan.name} subscription` })

    const response = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...(productId ? { product: productId } : { plan: plan.id }), ...form }),
    }).catch(() => null)
    const data = response
      ? ((await response.json().catch(() => null)) as { error?: string; reference?: string; redirectUrl?: string; instructions?: string } | null)
      : null

    if (!response || !response.ok || !data?.reference) {
      inFlight.current = false
      setSubmitting(false)
      setError(data?.error || "We couldn't start the payment. Please check your connection and try again.")
      return
    }

    if (data.redirectUrl) {
      window.location.assign(data.redirectUrl)
      return
    }

    setSubmitting(false)
    setPending({ reference: data.reference, instructions: data.instructions || "" })
  }

  if (pending) {
    return <PaymentStatusCard reference={pending.reference} instructions={pending.instructions} />
  }

  return (
    <div className="rounded-2xl border border-[#E8D4E0] bg-white p-4 shadow-[0_16px_52px_#3A0E2A12] sm:p-8">
      <div className="flex items-center justify-between gap-3 border-b border-[#E8D4E0] pb-5 sm:gap-4">
        {productImage && (
          <Image
            src={productImage}
            alt={`${plan.name} design preview`}
            width={96}
            height={96}
            className="size-16 shrink-0 rounded-xl border border-[#E8D4E0] object-cover sm:size-24"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#5E1A44]">{productId ? "Your product" : "Your plan"}</p>
          <h2 className="mt-1 break-words font-serif text-xl font-bold leading-tight text-[#3A0E2A] sm:text-2xl">{plan.name}</h2>
        </div>
        <p className="shrink-0 text-right">
          <span className="font-serif text-3xl font-bold text-[#3A0E2A]">{formatUsd(plan.amountUsd)}</span>
          <span className="block text-xs text-[#7A5A6D]">{productId ? "1 item" : "for 1 month"}</span>
        </p>
      </div>

      {!paymentsEnabled && (
        <div className="mt-6 rounded-xl border border-[#F2AE1C]/40 bg-[#F2AE1C]/10 p-4 text-sm text-[#3A0E2A]" role="status">
          Online payments are currently unavailable. For payment help, please contact Christbrand on{" "}
          <a href="https://wa.me/263780396185" className="font-semibold text-[#5E1A44] underline" target="_blank" rel="noreferrer">
            WhatsApp +263 78 039 6185
          </a>
          .
        </div>
      )}
      <form className="mt-6 flex flex-col gap-5" onSubmit={handleSubmit}>
        <fieldset disabled={submitting} className="flex min-w-0 flex-col gap-4">
          <legend className="mb-3 font-serif text-lg font-semibold text-[#3A0E2A]">Your details</legend>
          <div>
            <label htmlFor="checkout-name" className="mb-1 block text-sm font-medium text-[#3A0E2A]">Full name</label>
            <input
              id="checkout-name"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="checkout-email" className="mb-1 block text-sm font-medium text-[#3A0E2A]">Email</label>
            <input
              id="checkout-email"
              type="email"
              required
              maxLength={200}
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>

          <fieldset className="min-w-0 border-t border-[#E8D4E0] pt-4">
            <legend className="pr-3 font-serif text-lg font-semibold text-[#3A0E2A]">Payment method</legend>
            <div className="grid gap-3">
              {methods.map((method) => {
                const selected = form.method === method.id
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#5E1A44] ${selected ? "border-[#5E1A44] bg-[#5E1A44]/5 ring-1 ring-[#5E1A44]" : "border-[#E8D4E0] hover:border-[#5E1A44]/40"}`}
                  >
                    <input
                      type="radio"
                      name="method"
                      value={method.id}
                      checked={selected}
                      onChange={() => setForm({ ...form, method: method.id })}
                      aria-label={`${method.label}: ${method.hint}`}
                      className="mt-1 size-4 shrink-0 accent-[#5E1A44]"
                    />
                    <span className="min-w-0">
                      <span className="flex items-center gap-2 font-semibold text-[#3A0E2A]">
                        <span className="flex h-11 w-24 shrink-0 items-center rounded-md bg-white px-2 py-1"><Image src={method.logo} alt="" width={96} height={40} unoptimized className="max-h-9 w-full object-contain" /></span>
                        {method.label}
                      </span>
                      <span className="mt-1 block text-xs text-[#7A5A6D]">{method.hint}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {needsPhone && (
            <div>
              <label htmlFor="checkout-phone" className="mb-1 block text-sm font-medium text-[#3A0E2A]">
                {form.method === "ecocash" ? "EcoCash" : "OneMoney"} number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="0771234567"
                pattern="(\+?263|0)?7[0-9]{8}"
                title="A Zimbabwe mobile number, e.g. 0771234567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[\s()-]+/g, "") })}
                aria-describedby="phone-help"
                className={inputClass}
              />
              <p id="phone-help" className="mt-2 text-xs leading-5 text-[#7A5A6D]">Use your registered Zimbabwe mobile number. You will approve the payment on your phone once checkout starts.</p>
            </div>
          )}

          {!needsPhone && <p className="text-sm leading-6 text-[#7A5A6D]">Continue to Paynow to choose your payment option and follow its instructions.</p>}
        </fieldset>

        {error && (
          <p className="text-sm text-red-600" role="alert">{error}</p>
        )}

        <button
          type="submit"
          disabled={submitting || !paymentsEnabled}
          className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F2AE1C] px-4 py-3 text-sm font-bold text-[#3A0E2A] transition-colors hover:bg-[#FFD16A] focus-visible:outline-[#5E1A44] disabled:cursor-not-allowed disabled:bg-[#E8D4E0] disabled:text-[#6F5063]"
        >
          <Lock className="h-4 w-4" aria-hidden="true" />
          {!paymentsEnabled ? "Payment unavailable" : submitting ? "Starting payment..." : `Pay ${formatUsd(plan.amountUsd)}`}
        </button>
        <p className="text-center text-xs text-[#7A5A6D]">
          {productId ? "Payments are processed by Paynow Zimbabwe. This is a one-time product payment." : "When available, payments are processed by Paynow Zimbabwe. Each payment covers one month and does not renew automatically."}
        </p>
      </form>

      <p className="mt-6 text-center text-sm">
        <Link href={productId ? "/shop" : "/subscriptions"} className="text-[#5E1A44] underline-offset-4 hover:underline">{productId ? "Continue shopping" : "Change plan"}</Link>
      </p>
    </div>
  )
}
