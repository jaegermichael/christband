import { prisma } from "@/lib/db"
import type { PrayerRequest as PrismaPrayerRequest, RecordStatus } from "@prisma/client"

export type PrayerStatus = "pending" | "approved" | "rejected"

const statusMap: Record<PrayerStatus, RecordStatus> = {
  pending: "PENDING",
  approved: "APPROVED",
  rejected: "REJECTED",
}

const reverseStatusMap: Record<RecordStatus, PrayerStatus> = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  ARCHIVED: "rejected",
}

// What the public prayer wall is allowed to see: approved requests only, and no
// name when the person asked to post anonymously.
export type PublicPrayer = {
  id: string
  displayName: string
  city: string
  request: string
  prayers: number
  createdAt: string
}

export type AdminPrayer = PublicPrayer & {
  name: string
  anonymous: boolean
  status: PrayerStatus
}

function toPublic(prayer: PrismaPrayerRequest): PublicPrayer {
  return {
    id: prayer.id,
    displayName: prayer.anonymous ? "Anonymous" : prayer.name,
    city: prayer.city,
    request: prayer.request,
    prayers: prayer.prayers,
    createdAt: prayer.createdAt.toISOString(),
  }
}

function toAdmin(prayer: PrismaPrayerRequest): AdminPrayer {
  return {
    ...toPublic(prayer),
    name: prayer.name,
    anonymous: prayer.anonymous,
    status: reverseStatusMap[prayer.status] ?? "pending",
  }
}

export async function createPrayerRequest(input: { name: string; city: string; request: string; anonymous: boolean }) {
  const prayer = await prisma.prayerRequest.create({
    data: { ...input, status: statusMap.pending },
  })
  return toAdmin(prayer)
}

export async function listApprovedPrayers(limit = 50) {
  const prayers = await prisma.prayerRequest.findMany({
    where: { status: statusMap.approved },
    orderBy: { createdAt: "desc" },
    take: limit,
  })
  return prayers.map(toPublic)
}

export async function listAllPrayers() {
  const prayers = await prisma.prayerRequest.findMany({ orderBy: { createdAt: "desc" } })
  return prayers.map(toAdmin)
}

export async function updatePrayerStatus(id: string, status: PrayerStatus) {
  const existing = await prisma.prayerRequest.findUnique({ where: { id } })
  if (!existing) return null

  const updated = await prisma.prayerRequest.update({
    where: { id },
    data: { status: statusMap[status] },
  })
  return toAdmin(updated)
}

export async function addPrayer(id: string) {
  const existing = await prisma.prayerRequest.findUnique({ where: { id } })
  if (!existing || existing.status !== statusMap.approved) return null

  const updated = await prisma.prayerRequest.update({
    where: { id },
    data: { prayers: { increment: 1 } },
  })
  return toPublic(updated)
}
