import { z } from 'zod'
import { prisma } from '@/server/db'
import { denied, fail, ok, requireUser } from '@/server/http'
import type { TimeRecord } from '@/lib/records'

const RATES: Record<string, number> = {
  'Priya Sharma': 195,
  Solicitor: 185,
  Paralegal: 125,
  'Legal Secretary': 95,
}

const createTime = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  caseRef: z.string().trim().min(3).max(40),
  client: z.string().trim().min(2).max(120),
  description: z.string().trim().min(3).max(500),
  hours: z.number().positive().max(24),
  chargeable: z.boolean(),
})

function toTime(row: { id: string; date: string; solicitor: string; clientName: string; caseRef: string; description: string; hours: number; ratePence: number; chargeable: boolean; billed: boolean }): TimeRecord {
  return {
    id: row.id,
    date: row.date,
    solicitor: row.solicitor,
    client: row.clientName,
    caseRef: row.caseRef,
    description: row.description,
    hours: row.hours,
    rate: row.ratePence / 100,
    chargeable: row.chargeable,
    billed: row.billed,
  }
}

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  const rows = await prisma.timeEntry.findMany({ orderBy: { date: 'desc' } })
  return ok(rows.map(toTime))
}

export async function POST(request: Request) {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.recordTime) return fail('You do not have permission to record time.', 403)
  const parsed = createTime.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Enter a date, case, description, and hours.', 400)
  const matter = await prisma.matter.findUnique({ where: { ref: parsed.data.caseRef } })
  if (!matter) return fail('That matter reference is not on file.', 400)
  const rate = RATES[user.name] || RATES[user.roleLabel] || 185
  const row = await prisma.timeEntry.create({
    data: {
      date: parsed.data.date,
      solicitor: user.name,
      clientName: parsed.data.client,
      caseRef: parsed.data.caseRef,
      description: parsed.data.description,
      hours: parsed.data.hours,
      ratePence: rate * 100,
      chargeable: parsed.data.chargeable,
      billed: false,
    },
  })
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'time.create', detail: parsed.data.caseRef } })
  return ok(toTime(row), 201)
}
