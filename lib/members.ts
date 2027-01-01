import { prisma } from "@/lib/db"
import { normalizeZimPhone } from "@/lib/payments"
import type { MemberApplication as PrismaMemberApplication, RecordStatus } from "@prisma/client"

export type MemberStatus = "pending" | "approved" | "rejected"

export type MemberApplication = {
  id: string
  firstName: string
  lastName: string
  name: string
  email: string
  phone: string
  memberType: string
  province: string
  city: string
  church?: string
  status: MemberStatus
  dateApplied: string
  createdAt: string
  updatedAt: string
}

const statusMap: Record<MemberStatus, RecordStatus> = {
  pending: "PENDING",
  approved: "APPROVED",
  rejected: "REJECTED",
}

const reverseStatusMap: Record<RecordStatus, MemberStatus> = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  ARCHIVED: "pending",
}

function normalizeMember(member: PrismaMemberApplication): MemberApplication {
  return {
    id: member.id,
    firstName: member.firstName,
    lastName: member.lastName,
    name: `${member.firstName} ${member.lastName}`.trim(),
    email: member.email,
    phone: member.phone,
    memberType: member.memberType,
    province: member.province,
    city: member.city,
    church: member.church ?? undefined,
    status: reverseStatusMap[member.status] ?? "pending",
    dateApplied: member.createdAt.toISOString().slice(0, 10),
    createdAt: member.createdAt.toISOString(),
    updatedAt: member.updatedAt.toISOString(),
  }
}

export async function listMembers() {
  const members = await prisma.memberApplication.findMany({
    orderBy: { createdAt: "desc" },
  })
  return members.map(normalizeMember)
}

// Zimbabwean mobiles are stored as 07XXXXXXXX. Other numbers (landlines, members
// abroad) are kept as digits. Returns null when the number is clearly incomplete.
export function normalizeSignupPhone(input: string) {
  const digits = input.replace(/\D/g, "").replace(/^00/, "").replace(/^2630/, "263")
  const zim = normalizeZimPhone(digits)
  if (zim) return zim
  if (/^(07|2637)/.test(digits) || digits.length < 9 || digits.length > 15) return null
  return /^\s*(\+|00)/.test(input) ? `+${digits}` : digits
}

// Launch sign-up: name and phone only. The other columns stay empty until the
// team follows up. Submitting the same name and number twice keeps one record.
export async function createQuickSignup(input: { name: string; phone: string; memberType: string }) {
  const [firstName, ...rest] = input.name.trim().split(/\s+/)
  const lastName = rest.join(" ")

  const samePhone = await prisma.memberApplication.findMany({
    where: { phone: input.phone },
    select: { firstName: true, lastName: true },
  })
  const key = `${firstName} ${lastName}`.toLowerCase()
  if (samePhone.some((m) => `${m.firstName} ${m.lastName}`.toLowerCase() === key)) return

  await prisma.memberApplication.create({
    data: {
      firstName,
      lastName,
      phone: input.phone,
      memberType: input.memberType,
      email: "",
      province: "",
      city: "",
      status: statusMap.pending,
    },
  })
}

export async function updateMemberStatus(id: string, status: MemberStatus) {
  const existing = await prisma.memberApplication.findUnique({ where: { id } })
  if (!existing) return null

  const updated = await prisma.memberApplication.update({
    where: { id },
    data: { status: statusMap[status], reviewedAt: new Date() },
  })

  return normalizeMember(updated)
}
