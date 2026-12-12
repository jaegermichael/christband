import bcrypt from "bcryptjs"
import { prisma } from "@/lib/db"

function defaultAdminEmail() {
  return (process.env.ADMIN_EMAIL || "admin@christbrand.co.zw").toLowerCase()
}

function defaultAdminPassword() {
  return process.env.ADMIN_PASSWORD || ""
}

// Make sure the owner account from ADMIN_EMAIL / ADMIN_PASSWORD exists in the database.
// The password hash is refreshed whenever ADMIN_PASSWORD changes, so rotating the
// Vercel environment variable rotates the login.
async function ensureDefaultAdmin() {
  const password = defaultAdminPassword()
  if (!password) return

  const email = defaultAdminEmail()
  const existing = await prisma.adminUser.findUnique({ where: { email } })

  if (!existing) {
    await prisma.adminUser.create({
      data: {
        name: "ChristBand Admin",
        email,
        passwordHash: await bcrypt.hash(password, 12),
        role: "OWNER",
        active: true,
      },
    })
    return
  }

  if (!(await bcrypt.compare(password, existing.passwordHash))) {
    await prisma.adminUser.update({
      where: { id: existing.id },
      data: { passwordHash: await bcrypt.hash(password, 12) },
    })
  }
}

export async function verifyAdminUser(email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  if (normalizedEmail === defaultAdminEmail()) {
    await ensureDefaultAdmin()
  }

  const user = await prisma.adminUser.findUnique({ where: { email: normalizedEmail } })
  if (!user || !user.active) return null

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) return null

  return prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  })
}
