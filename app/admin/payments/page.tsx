"use client"

import { useEffect, useState } from "react"
import { Search, RefreshCw } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

type PaymentStatus = "pending" | "paid" | "failed" | "refunded"

interface Payment {
  id: string
  reference: string
  payerName: string
  email?: string
  phone?: string
  plan?: string
  description?: string
  amount: string
  method: string
  status: PaymentStatus
  paynowStatus?: string
  paynowReference?: string
  createdAt: string
  paidAt?: string
}

const statusColors: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  paid: "bg-emerald-100 text-emerald-800 border-emerald-200",
  failed: "bg-red-100 text-red-800 border-red-200",
  refunded: "bg-slate-100 text-slate-700 border-slate-200",
}

function formatDate(iso?: string) {
  return iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : "-"
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState<"all" | PaymentStatus>("all")

  const load = () => {
    setLoading(true)
    fetch("/api/admin/payments", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { payments?: Payment[] }) => setPayments(data.payments ?? []))
      .catch(() => setPayments([]))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const term = search.toLowerCase()
  const visible = payments.filter((p) => {
    const matchesFilter = filter === "all" || p.status === filter
    const matchesSearch =
      !term ||
      [p.payerName, p.email, p.phone, p.reference, p.paynowReference].some((v) => v?.toLowerCase().includes(term))
    return matchesFilter && matchesSearch
  })

  const paidTotal = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + Number(p.amount), 0)
  const paidCount = payments.filter((p) => p.status === "paid").length
  const pendingCount = payments.filter((p) => p.status === "pending").length

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-[#2F0B20]">Payments</h1>
          <p className="text-sm text-[#7A5A6D]">Subscription and shop payments made through Paynow</p>
        </div>
        <Button variant="outline" size="sm" onClick={load} className="w-fit border-[#E8E0D0]">
          <RefreshCw className="mr-2 h-4 w-4" /> Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E8E0D0] bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-[#7A5A6D]">Received (paid)</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#2F0B20]">${paidTotal.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border border-[#E8E0D0] bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-[#7A5A6D]">Paid payments</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#2F0B20]">{paidCount}</p>
        </div>
        <div className="rounded-xl border border-[#E8E0D0] bg-white p-4 shadow-sm">
          <p className="text-xs uppercase tracking-wider text-[#7A5A6D]">Awaiting payment</p>
          <p className="mt-1 font-serif text-2xl font-bold text-[#2F0B20]">{pendingCount}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList className="bg-[#F5F0E8]">
            {(["all", "paid", "pending", "failed", "refunded"] as const).map((value) => (
              <TabsTrigger key={value} value={value} className="capitalize data-[state=active]:bg-[#551839] data-[state=active]:text-white">
                {value}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A5A6D]" />
          <Input
            placeholder="Search name, phone, reference..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border-[#E8E0D0] bg-white pl-9 focus-visible:ring-[#551839]"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#E8E0D0] bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-[#F5F0E8]/50 hover:bg-[#F5F0E8]/50">
              <TableHead className="font-semibold text-[#2F0B20]">Payer</TableHead>
              <TableHead className="font-semibold text-[#2F0B20]">Plan or product</TableHead>
              <TableHead className="font-semibold text-[#2F0B20]">Amount</TableHead>
              <TableHead className="font-semibold text-[#2F0B20]">Method</TableHead>
              <TableHead className="font-semibold text-[#2F0B20]">Reference</TableHead>
              <TableHead className="font-semibold text-[#2F0B20]">Date</TableHead>
              <TableHead className="font-semibold text-[#2F0B20]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-[#7A5A6D]">Loading payments...</TableCell>
              </TableRow>
            ) : visible.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="py-12 text-center text-[#7A5A6D]">No payments yet</TableCell>
              </TableRow>
            ) : (
              visible.map((p) => (
                <TableRow key={p.id} className="hover:bg-[#F5F0E8]/30">
                  <TableCell>
                    <div className="font-medium text-[#2F0B20]">{p.payerName}</div>
                    <div className="text-xs text-[#7A5A6D]">{p.email}</div>
                    <div className="text-xs text-[#7A5A6D]">{p.phone}</div>
                  </TableCell>
                  <TableCell className="capitalize text-[#2F0B20]">{p.plan?.startsWith("product:") ? p.description ?? p.plan : p.plan ?? "-"}</TableCell>
                  <TableCell className="font-semibold text-[#2F0B20]">${p.amount}</TableCell>
                  <TableCell className="text-[#7A5A6D]">{p.method}</TableCell>
                  <TableCell>
                    <div className="font-mono text-xs text-[#2F0B20]">{p.reference}</div>
                    {p.paynowReference && <div className="text-xs text-[#7A5A6D]">Paynow {p.paynowReference}</div>}
                  </TableCell>
                  <TableCell className="text-xs text-[#7A5A6D]">
                    {formatDate(p.createdAt)}
                    {p.paidAt && <div>Paid {formatDate(p.paidAt)}</div>}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColors[p.status]}>{p.status.charAt(0).toUpperCase() + p.status.slice(1)}</Badge>
                    {p.paynowStatus && <div className="mt-1 text-xs text-[#7A5A6D]">{p.paynowStatus}</div>}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
