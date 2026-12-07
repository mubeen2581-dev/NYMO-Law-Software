import { prisma } from '@/server/db'
import { denied, ok, requireUser } from '@/server/http'
import type { StaffRecord } from '@/lib/records'

const AREAS: Record<string, string[]> = {
  'Sarah Johnson': ['Criminal Law', 'Conveyancing'],
  'David Chen': ['Family Law', 'Wills & Probate'],
  'Priya Sharma': ['Immigration', 'Personal Injury'],
  'Michael Brown': ['Criminal Law'],
}

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  const [people, matters, time] = await Promise.all([
    prisma.user.findMany({ where: { active: true }, orderBy: { createdAt: 'asc' } }),
    prisma.matter.findMany(),
    prisma.timeEntry.findMany(),
  ])
  const staff: StaffRecord[] = people.map(person => ({
    id: person.id,
    name: person.name,
    role: person.roleLabel,
    practiceAreas: AREAS[person.name] || [],
    email: person.email,
    phone: person.phone,
    office: person.office,
    status: person.active ? 'Active' : 'Inactive',
    activeCases: matters.filter(matter => matter.solicitor === person.name && matter.status === 'Active').length,
    billableHours: time.filter(entry => entry.solicitor === person.name && entry.chargeable).reduce((sum, entry) => sum + entry.hours, 0),
  }))
  return ok(staff)
}
