import { prisma } from '@/server/db'
import { denied, fail, ok, requireUser } from '@/server/http'
import { isSabcState, readLegalAid, writeLegalAid } from '@/server/legalAid'

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.legalAid) return fail('You do not have permission to open legal aid claims.', 403)
  return ok(await readLegalAid())
}

export async function PUT(request: Request) {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.legalAid) return fail('You do not have permission to change legal aid claims.', 403)
  const body = await request.json().catch(() => null)
  if (!isSabcState(body)) return fail('The legal aid record was not in the expected shape.', 400)
  await writeLegalAid({ ...body, version: 1 })
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'legal-aid.save', detail: `${body.claims.length} claims` } })
  return ok({ ok: true })
}
