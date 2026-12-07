import { z } from 'zod'
import { prisma } from '@/server/db'
import { readDataMode, writeDataMode } from '@/server/dataset'
import { denied, fail, ok, requireUser } from '@/server/http'

const change = z.object({ mode: z.enum(['demo', 'live']) })

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  const mode = await readDataMode(prisma)
  return ok({ mode })
}

export async function POST(request: Request) {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.manageStaff) return fail('Only a firm administrator can change the data mode.', 403)
  const parsed = change.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Choose development or production.', 400)
  await writeDataMode(prisma, parsed.data.mode)
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'mode.change', detail: parsed.data.mode } })
  return ok({ mode: parsed.data.mode })
}
