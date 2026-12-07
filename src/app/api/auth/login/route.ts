import { z } from 'zod'
import { prisma } from '@/server/db'
import { verifyPassword } from '@/server/password'
import { createSession, destroySession } from '@/server/session'
import { denied, fail, ok, requireUser } from '@/server/http'

const attempts = new Map<string, { count: number; reset: number }>()

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1).max(200),
  keep: z.boolean().optional(),
})

function limited(email: string) {
  const now = Date.now()
  const row = attempts.get(email)
  if (!row || row.reset < now) {
    attempts.set(email, { count: 1, reset: now + 15 * 60 * 1000 })
    return false
  }
  row.count += 1
  return row.count > 8
}

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Enter a valid email and password.', 400)
  const email = parsed.data.email.toLowerCase()
  if (limited(email)) return fail('Too many sign-in attempts. Wait 15 minutes and try again.', 429)
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.active || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return fail('Those credentials were not recognised.', 401)
  }
  attempts.delete(email)
  await createSession(user.id, Boolean(parsed.data.keep))
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'auth.login' } })
  return ok({ ok: true })
}

export async function DELETE() {
  const actor = await requireUser()
  await destroySession()
  if (!denied(actor)) {
    await prisma.auditEvent.create({ data: { actorEmail: actor.email, action: 'auth.logout' } })
  }
  return ok({ ok: true })
}
