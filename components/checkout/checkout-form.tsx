"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { Lock, Smartphone, CreditCard } from "lucide-react"
import { trackEvent } from "@/lib/meta-pixel"
import { formatUsd } from "@/lib/plans"
import { PaymentStatusCard } from "@/components/checkout/payment-status"

type Method = "ecocash" | "onemoney" | "web"

const methods: { id: Method; label: string; hint: string; icon: typeof Smartphone }[] = [
  { id: "ecocash", label: "EcoCash", hint: "Approve on your phone", icon: Smartphone },
  { id: "onemoney", label: "OneMoney", hint: "Approve on your phone", icon: Smartphone },
  { id: "web", label: "Card / other", hint: "Pay on Paynow's secure page", icon: CreditCard },
]

const inputClass =
  "w-full rounded-xl border border-[#E8E0D0] bg-white px-4 py-2.5 text-sm text-[#2F0B20] outline-none placeholder:text-[#7A5A6D]/60 focus:border-[#551839] focus:ring-1 focus:ring-[#551839]"

export function CheckoutForm({
  plan,
  paymentsEnabled,
}: {
  plan: { id: string; name: string; amountUsd: number; period: string }
  paymentsEnabled: boolean
}) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", method: "ecocash" as Method })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState<{ reference: string; instructions: string } | null>(null)

  const needsPhone = form.method !== "web"

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    trackEvent("InitiateCheckout", { value: plan.amountUsd, currency: "USD", content_name: `${plan.name} subscription` })

    const response = await fetch("/api/payments/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: plan.id, ...form }),
    }).catch(() => null)
    const data = response
      ? ((await response.json().catch(() => null)) as { error?: string; reference?: string; redirectUrl?: string; instructions?: string } | null)
      : null

    if (!response || !response.ok || !data?.reference) {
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
    <div className="rounded-2xl border border-[#E8E0D0] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-baseline justify-between gap-4 border-b border-[#E8E0D0] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#D4AF37]">Your plan</p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F0B20]">{plan.name}</h2>
        </div>
        <p className="text-right">
          <span className="font-serif text-3xl font-bold text-[#2F0B20]">{formatUsd(plan.amountUsd)}</span>
          <span className="block text-xs text-[#7A5A6D]">for 1 month</span>
        </p>
      </div>

      {!paymentsEnabled ? (
        <div className="mt-6 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-4 text-sm text-[#2F0B20]" role="status">
          Online payments are being switched on. To subscribe now, please contact Christbrand on{" "}
          <a href="https://wa.me/263780396185" className="font-semibold text-[#551839] underline" target="_blank" rel="noreferrer">
            WhatsApp +263 78 039 6185
          </a>
          .
        </div>
      ) : (
        <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="checkout-name" className="mb-1 block text-sm font-medium text-[#2F0B20]">Full name</label>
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
            <label htmlFor="checkout-email" className="mb-1 block text-sm font-medium text-[#2F0B20]">Email</label>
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

          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-[#2F0B20]">Pay with</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {methods.map((method) => {
                const selected = form.method === method.id
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border p-3 text-sm transition-colors ${selected ? "border-[#551839] bg-[#551839]/5 ring-1 ring-[#551839]" : "border-[#E8E0D0] hover:border-[#551839]/40"}`}
                  >
                    <input
                      type="radio"
                      name="method"
                      value={method.id}
                      checked={selected}
                      onChange={() => setForm({ ...form, method: method.id })}
                      aria-label={`${method.label}: ${method.hint}`}
                      className="peer sr-only"
                    />
                    <span className="flex items-center gap-2 font-semibold text-[#2F0B20]">
                      <method.icon className="h-4 w-4 text-[#551839]" aria-hidden="true" />
                      {method.label}
                    </span>
                    <span className="text-xs text-[#7A5A6D]">{method.hint}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {needsPhone && (
            <div>
              <label htmlFor="checkout-phone" className="mb-1 block text-sm font-medium text-[#2F0B20]">
                {form.method === "ecocash" ? "EcoCash" : "OneMoney"} number
              </label>
              <input
                id="checkout-phone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="0771234567"
                pattern="^(\+?263|0)?7\d{8}$"
                title="A Zimbabwe mobile number, e.g. 0771234567"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\s+/g, "") })}
                className={inputClass}
              />
            </div>
          )}

          {error && (
            <p className="text-sm text-red-600" role="alert">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#551839] to-[#7A2A5E] py-3 text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Starting payment..." : `Pay ${formatUsd(plan.amountUsd)}`}
          </button>
          <p className="text-center text-xs text-[#7A5A6D]">
            Payments are processed securely by Paynow Zimbabwe. Each payment covers one month and does not renew automatically.
          </p>
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/subscriptions" className="text-[#551839] underline-offset-4 hover:underline">Change plan</Link>
      </p>
    </div>
  )
}
