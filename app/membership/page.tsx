"use client"

import { useState } from "react"
import Link from "next/link"
import { trackEvent } from "@/lib/meta-pixel"
import { PAYMENTS_OPEN } from "@/lib/launch"
import { rememberMember } from "@/lib/member-name"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import { UserPlus, CheckCircle } from "lucide-react"

// 16px text stops iPhones zooming in when a field is tapped.
const fieldStyle = "w-full rounded-xl border border-[#E8E0D0] bg-[#F5F0E8] px-4 py-3 text-base text-[#2F0B20] placeholder:text-[#7A5A6D] outline-none focus:border-[#551839] focus:ring-1 focus:ring-[#551839]"

export default function MembershipPage() {
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [joined, setJoined] = useState(false)
  const [error, setError] = useState("")

  const submit = async () => {
    setSubmitting(true)
    setError("")

    // Links such as /membership?type=church record who is joining without asking.
    const type = new URLSearchParams(window.location.search).get("type") ?? undefined
    const response = await fetch("/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, type }),
    }).catch(() => null)

    setSubmitting(false)

    if (!response || !response.ok) {
      const data = response ? ((await response.json().catch(() => null)) as { error?: string } | null) : null
      setError(data?.error || "We could not save your details. Please check your connection and try again.")
      return
    }

    trackEvent("CompleteRegistration", { content_name: type || "Membership" })
    rememberMember(name)
    setJoined(true)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageHeader
          artwork="/images/sections/welcome.webp"
          badge="Join Us"
          title="Join Christbrand"
          description="It is free. Just your name and phone number."
        />

        <section className="mx-auto max-w-xl px-4 py-10">
          <div className="rounded-2xl border border-[#E8E0D0] bg-[#FFFFFF] p-6 shadow-sm md:p-8">
            {joined ? (
              <div className="py-6 text-center" role="status">
                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[#D4AF37] to-[#E8CC6A]">
                  <CheckCircle className="h-10 w-10 text-[#2F0B20]" aria-hidden="true" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#2F0B20]">Welcome to Christbrand!</h2>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-[#7A5A6D]">
                  You have joined. We have saved your details and will be in touch by phone or WhatsApp.
                </p>
                <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                  <Link href={PAYMENTS_OPEN ? "/subscriptions" : "/prayer"} className="rounded-xl bg-gradient-to-r from-[#551839] to-[#7A2A5E] px-6 py-3 text-sm font-semibold text-[#FFFDF7] transition-all hover:brightness-110">
                    {PAYMENTS_OPEN ? "Choose a Subscription" : "Share a Prayer Request"}
                  </Link>
                  <Link href="/" className="rounded-xl border border-[#E8E0D0] px-6 py-3 text-sm font-semibold text-[#551839] transition-all hover:bg-[#F5F0E8]">
                    Back to Home
                  </Link>
                </div>
              </div>
            ) : (
              <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); submit() }}>
                <div className="mb-2 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#551839] to-[#7A2A5E]">
                    <UserPlus className="h-5 w-5 text-[#D4AF37]" aria-hidden="true" />
                  </div>
                  <h2 className="font-serif text-xl font-bold text-[#2F0B20]">Your details</h2>
                </div>
                <div>
                  <label htmlFor="name" className="mb-1 block text-sm font-medium text-[#2F0B20]">Name</label>
                  <input id="name" type="text" autoComplete="name" required maxLength={100} placeholder="Your full name" value={name} onChange={(e) => { setName(e.target.value); setError("") }} className={fieldStyle} />
                </div>
                <div>
                  <label htmlFor="phone" className="mb-1 block text-sm font-medium text-[#2F0B20]">Phone number</label>
                  <input id="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="077 123 4567" value={phone} onChange={(e) => { setPhone(e.target.value); setError("") }} className={fieldStyle} />
                </div>
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <button type="submit" disabled={submitting} className="mt-2 w-full rounded-xl bg-gradient-to-r from-[#551839] to-[#7A2A5E] py-3.5 text-base font-semibold text-[#FFFDF7] transition-all hover:brightness-110 disabled:opacity-70">
                  {submitting ? "Joining..." : "Join free"}
                </button>
                <p className="text-center text-xs text-[#7A5A6D]">
                  See our <Link href="/privacy" className="underline">Privacy Policy</Link>.
                </p>
              </form>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
