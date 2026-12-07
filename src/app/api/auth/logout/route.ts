import { destroySession } from '@/server/session'
import { ok } from '@/server/http'
import { prisma } from '@/server/db'
import { currentUser } from '@/server/session'

export async function POST() {
  const user = await currentUser()
  await destroySession()
  if (user) await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'auth.logout' } })
  return ok({ ok: true })
}
