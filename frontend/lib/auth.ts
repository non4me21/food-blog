import { createHash, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

export const SESSION_COOKIE_NAME = "admin_session"

export function computeSessionToken(login: string, password: string): string {
  return createHash("sha256")
    .update(login + ":" + password + ":kacperje-admin-v1")
    .digest("hex")
}

export function isValidSession(token: string | undefined): boolean {
  const adminLogin = process.env.ADMIN_LOGIN
  const adminPassword = process.env.ADMIN_PASSWORD
  if (!token || !adminLogin || !adminPassword) return false

  const actual = Buffer.from(token)
  const expected = Buffer.from(computeSessionToken(adminLogin, adminPassword))
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

// Server actions are public endpoints, so each one must check the session itself, not rely on middleware
export async function requireAdmin(): Promise<void> {
  const cookieStore = await cookies()
  if (!isValidSession(cookieStore.get(SESSION_COOKIE_NAME)?.value)) redirect("/slowik/login")
}
