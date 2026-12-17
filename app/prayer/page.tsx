"use client"

import { useEffect, useState, type FormEvent } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { PageHeader } from "@/components/page-header"
import { HandHeart, Send, Heart, Clock, User, CheckCircle2 } from "lucide-react"
import { trackEvent } from "@/lib/meta-pixel"

type Prayer = {
  id: string
  displayName: string
  city: string
  request: string
  prayers: number
  createdAt: string
}

const cities = ["Harare", "Bulawayo", "Mutare", "Gweru", "Masvingo", "Kwekwe", "Chinhoyi", "Marondera", "Kadoma", "Bindura", "Other"]
const PRAYED_KEY = "christband-prayed"

function timeAgo(iso: string) {
  const minutes = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.round(hours / 24)
  return `${days} day${days === 1 ? "" : "s"} ago`
}

export default function PrayerPage() {
  const [formData, setFormData] = useState({ name: "", city: "", request: "", anonymous: false, website: "" })
  const [prayers, setPrayers] = useState<Prayer[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState("")
  const [prayed, setPrayed] = useState<string[]>([])

  useEffect(() => {
    try {
      setPrayed(JSON.parse(window.localStorage.getItem(PRAYED_KEY) || "[]"))
    } catch {
      setPrayed([])
    }
    fetch("/api/prayer")
      .then((response) => response.json())
      .then((data: { prayers?: Prayer[] }) => setPrayers(data.prayers ?? []))
      .catch(() => setPrayers([]))
      .finally(() => setLoading(false))
  }, [])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setSubmitting(true)
    const response = await fetch("/api/prayer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    }).catch(() => null)
    setSubmitting(false)

    if (!response || !response.ok) {
      const data = response ? await response.json().catch(() => null) : null
      setError(data?.error || "We couldn't send your prayer request. Please try again.")
      return
    }

    trackEvent("Lead", { content_name: "Prayer request" })
    setSubmitted(true)
    setFormData({ name: "", city: "", request: "", anonymous: false, website: "" })
  }

  const handlePray = async (id: string) => {
    if (prayed.includes(id)) return
    const response = await fetch(`/api/prayer/${id}/pray`, { method: "POST" }).catch(() => null)
    if (!response || !response.ok) return
    const data = (await response.json()) as { prayer: Prayer }
    setPrayers((prev) => prev.map((p) => (p.id === id ? data.prayer : p)))
    const next = [...prayed, id]
    setPrayed(next)
    window.localStorage.setItem(PRAYED_KEY, JSON.stringify(next))
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      <Navbar />
      <main id="main-content" className="flex-1">
        <PageHeader
          artwork="/images/sections/prayer.webp"
          badge="Prayer"
          title="Prayer Corner"
          description="Share your prayer requests and stand in faith with believers across Zimbabwe. We are one body, praying together."
        />

        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid gap-10 lg:grid-cols-3">
            {/* Submit form */}
            <div className="lg:col-span-1">
              <div className="sticky top-28 rounded-2xl border border-border bg-card/50 p-6 shadow-brand-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-secondary">
                    <Send className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <h2 className="font-serif text-xl font-bold text-foreground">Submit a Prayer</h2>
                </div>

                {submitted ? (
                  <div className="flex flex-col items-start gap-3 rounded-xl border border-secondary/30 bg-secondary/10 p-4" role="status">
                    <CheckCircle2 className="h-6 w-6 text-secondary" aria-hidden="true" />
                    <p className="text-sm text-foreground">
                      Thank you. Your prayer request has been received. It will appear on the Prayer Wall once our team has reviewed it.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="text-sm font-semibold text-secondary underline-offset-4 hover:underline"
                    >
                      Submit another request
                    </button>
                  </div>
                ) : (
                <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="prayer-website">Website</label>
                    <input
                      id="prayer-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="prayer-name" className="mb-1 block text-sm font-medium text-foreground">Your Name</label>
                    <input
                      id="prayer-name"
                      type="text"
                      placeholder="Enter your name"
                      maxLength={80}
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full rounded-xl border border-input bg-background/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label htmlFor="prayer-city" className="mb-1 block text-sm font-medium text-foreground">City</label>
                    <select
                      id="prayer-city"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full rounded-xl border border-input bg-background/50 px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary"
                    >
                      <option value="">Select city</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prayer-request" className="mb-1 block text-sm font-medium text-foreground">Prayer Request</label>
                    <textarea
                      id="prayer-request"
                      rows={4}
                      required
                      minLength={10}
                      maxLength={1500}
                      placeholder="Share your prayer request here..."
                      value={formData.request}
                      onChange={(e) => setFormData({ ...formData, request: e.target.value })}
                      className="w-full rounded-xl border border-input bg-background/50 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary resize-none"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={formData.anonymous}
                      onChange={(e) => setFormData({ ...formData, anonymous: e.target.checked })}
                      className="rounded border-input text-primary focus:ring-primary"
                    />
                    Post anonymously
                  </label>
                  {error && (
                    <p className="text-sm text-red-600" role="alert">{error}</p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl bg-gradient-to-r from-primary to-secondary py-3 text-sm font-semibold text-primary-foreground transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
                  >
                    {submitting ? "Sending..." : "Submit Prayer Request"}
                  </button>
                  <p className="text-xs text-muted-foreground">
                    Requests are reviewed before they appear on the Prayer Wall.
                  </p>
                </form>
                )}
              </div>
            </div>

            {/* Prayer wall */}
            <div className="lg:col-span-2">
              <h2 className="mb-6 flex items-center gap-3 font-serif text-2xl font-bold text-foreground">
                <HandHeart className="h-6 w-6 text-secondary" />
                Prayer Wall
              </h2>
              <div className="flex flex-col gap-4">
                {loading ? (
                  <p className="rounded-2xl border border-border bg-card/50 p-5 text-sm text-muted-foreground">Loading prayer requests...</p>
                ) : prayers.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card/50 p-5 text-sm text-muted-foreground">
                    No prayer requests have been shared yet. Be the first to share yours, and believers across Zimbabwe will stand with you.
                  </p>
                ) : (
                  prayers.map((prayer) => {
                    const hasPrayed = prayed.includes(prayer.id)
                    return (
                      <div key={prayer.id} className="rounded-2xl border border-border bg-card/50 p-5 shadow-brand-sm transition-all hover:shadow-brand">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
                              <User className="h-4 w-4 text-secondary" />
                            </div>
                            <div>
                              <span className="text-sm font-semibold text-foreground">{prayer.displayName}</span>
                              <span className="ml-2 text-xs text-muted-foreground">{prayer.city}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {timeAgo(prayer.createdAt)}
                          </div>
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{prayer.request}</p>
                        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                          <button
                            type="button"
                            onClick={() => handlePray(prayer.id)}
                            disabled={hasPrayed}
                            aria-pressed={hasPrayed}
                            className="flex items-center gap-1.5 text-sm text-secondary transition-colors hover:text-primary active:scale-[0.98] disabled:cursor-default disabled:opacity-80"
                          >
                            <Heart className={`h-4 w-4 ${hasPrayed ? "fill-current" : ""}`} />
                            {hasPrayed ? "Praying" : "Pray"} ({prayer.prayers})
                          </button>
                          <span className="text-xs text-muted-foreground">
                            {prayer.prayers} {prayer.prayers === 1 ? "person" : "people"} praying
                          </span>
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}