"use client"

import { useEffect, useState } from "react"
import { Check, X, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PrayerStatus = "pending" | "approved" | "rejected"

interface Prayer {
  id: string
  name: string
  displayName: string
  anonymous: boolean
  city: string
  request: string
  prayers: number
  status: PrayerStatus
  createdAt: string
}

const statusColors: Record<PrayerStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-red-100 text-red-800 border-red-200",
}

export default function AdminPrayerPage() {
  const [prayers, setPrayers] = useState<Prayer[]>([])
  const [filter, setFilter] = useState<"all" | PrayerStatus>("pending")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch("/api/admin/prayer")
      .then((response) => response.json())
      .then((data: { prayers?: Prayer[] }) => setPrayers(data.prayers ?? []))
      .catch(() => setPrayers([]))
      .finally(() => setLoading(false))
  }, [])

  const updateStatus = async (id: string, status: PrayerStatus) => {
    const response = await fetch(`/api/admin/prayer/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    if (!response.ok) return
    const data = (await response.json()) as { prayer: Prayer }
    setPrayers((prev) => prev.map((p) => (p.id === id ? data.prayer : p)))
  }

  const visible = prayers.filter((p) => filter === "all" || p.status === filter)
  const pendingCount = prayers.filter((p) => p.status === "pending").length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#2F0B20]">Prayer Requests</h1>
          <p className="text-sm text-[#7A5A6D]">Approve requests before they appear on the public Prayer Wall</p>
        </div>
        <Badge variant="outline" className="w-fit border-amber-300 bg-amber-50 text-amber-700">
          {pendingCount} Pending
        </Badge>
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
        <TabsList className="bg-[#F5F0E8]">
          {(["pending", "approved", "rejected", "all"] as const).map((value) => (
            <TabsTrigger
              key={value}
              value={value}
              className="capitalize data-[state=active]:bg-[#551839] data-[state=active]:text-white"
            >
              {value}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="space-y-3">
        {loading ? (
          <p className="rounded-xl border border-[#E8E0D0] bg-white p-6 text-center text-[#7A5A6D]">Loading prayer requests...</p>
        ) : visible.length === 0 ? (
          <p className="rounded-xl border border-[#E8E0D0] bg-white p-6 text-center text-[#7A5A6D]">No prayer requests here.</p>
        ) : (
          visible.map((prayer) => (
            <article key={prayer.id} className="rounded-xl border border-[#E8E0D0] bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="font-medium text-[#2F0B20]">
                    {prayer.name}
                    {prayer.anonymous && <span className="ml-2 text-xs font-normal text-[#7A5A6D]">(shown as Anonymous)</span>}
                  </p>
                  <p className="text-xs text-[#7A5A6D]">
                    {prayer.city} · {new Date(prayer.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })} · {prayer.prayers} praying
                  </p>
                </div>
                <Badge className={`w-fit ${statusColors[prayer.status]}`}>
                  {prayer.status.charAt(0).toUpperCase() + prayer.status.slice(1)}
                </Badge>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#2F0B20]">{prayer.request}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {prayer.status !== "approved" && (
                  <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => updateStatus(prayer.id, "approved")}>
                    <Check className="mr-1 h-4 w-4" /> Approve
                  </Button>
                )}
                {prayer.status !== "rejected" && (
                  <Button size="sm" variant="outline" className="border-red-200 text-red-700 hover:bg-red-50" onClick={() => updateStatus(prayer.id, "rejected")}>
                    <X className="mr-1 h-4 w-4" /> {prayer.status === "approved" ? "Remove from wall" : "Reject"}
                  </Button>
                )}
                {prayer.status !== "pending" && (
                  <Button size="sm" variant="ghost" className="text-[#7A5A6D]" onClick={() => updateStatus(prayer.id, "pending")}>
                    <RotateCcw className="mr-1 h-4 w-4" /> Back to pending
                  </Button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
