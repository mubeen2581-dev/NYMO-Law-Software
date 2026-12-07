import { setCachedAccess } from '@/lib/access'

export const DEMO_EMAIL = 'sarah.johnson@nymolaw.co.uk'
export const DEMO_PASSWORD = 'password'

export async function signOut() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => undefined)
  setCachedAccess(null)
}
