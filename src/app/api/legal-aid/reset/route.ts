import { prisma } from '@/server/db'
import { denied, fail, ok, requireUser } from '@/server/http'
import { resetLegalAid } from '@/server/legalAid'

export async function POST() {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.legalAid) return fail('You do not have permission to reset legal aid claims.', 403)
  const state = await resetLegalAid()
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'legal-aid.reset' } })
  return ok(state)
}
