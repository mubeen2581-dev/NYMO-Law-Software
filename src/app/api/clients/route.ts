import { z } from 'zod'
import { prisma } from '@/server/db'
import { denied, fail, ok, requireUser } from '@/server/http'
import type { ClientRecord } from '@/lib/records'

const createClient = z.object({
  name: z.string().trim().min(2).max(120),
  type: z.enum(['Individual', 'Business']),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(''),
  address: z.string().trim().max(240).optional().default(''),
  dob: z.string().trim().max(20).optional().default(''),
})

function toClient(row: { id: string; ref: string; name: string; type: string; email: string; phone: string; address: string; dob: string; status: string; amlStatus: string; createdAt: Date; _count: { matters: number } }): ClientRecord {
  return {
    id: row.id,
    ref: row.ref,
    name: row.name,
    type: row.type,
    email: row.email,
    phone: row.phone,
    address: row.address,
    dob: row.dob,
    status: row.status,
    amlStatus: row.amlStatus,
    cases: row._count.matters,
    createdAt: row.createdAt.toISOString().slice(0, 10),
  }
}

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  const rows = await prisma.client.findMany({
    include: { _count: { select: { matters: true } } },
    orderBy: { createdAt: 'asc' },
  })
  return ok(rows.map(toClient))
}

export async function POST(request: Request) {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.createClient) return fail('You do not have permission to add clients.', 403)
  const parsed = createClient.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Enter the client name, type, and a valid email.', 400)
  const count = await prisma.client.count()
  const ref = `CL/2026/${String(100 + count).padStart(4, '0')}`
  const row = await prisma.client.create({
    data: { ...parsed.data, ref, email: parsed.data.email.toLowerCase() },
    include: { _count: { select: { matters: true } } },
  })
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'client.create', detail: ref } })
  return ok(toClient(row), 201)
}
