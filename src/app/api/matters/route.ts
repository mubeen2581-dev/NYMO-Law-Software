import { prisma } from '@/server/db'
import { denied, ok, requireUser } from '@/server/http'
import type { MatterRecord } from '@/lib/records'

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  const rows = await prisma.matter.findMany({ include: { client: true }, orderBy: { openedDate: 'asc' } })
  const matters: MatterRecord[] = rows.map(row => ({
    id: row.id,
    ref: row.ref,
    title: row.title,
    client: row.client.name,
    clientId: row.clientId,
    practiceArea: row.practiceArea,
    solicitor: row.solicitor,
    status: row.status,
    openedDate: row.openedDate,
    courtDate: row.courtDate,
    value: row.valuePence / 100,
    legalAid: row.legalAid,
    legalAidRef: row.legalAidRef,
    priority: row.priority,
  }))
  return ok(matters)
}
