import { z } from 'zod'
import { prisma } from '@/server/db'
import { denied, fail, ok, requireUser } from '@/server/http'
import type { InvoiceRecord } from '@/lib/records'

const createInvoice = z.object({
  client: z.string().trim().min(2).max(120),
  caseRef: z.string().trim().min(3).max(40),
  type: z.string().trim().min(2).max(40),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  amount: z.number().positive().max(1_000_000),
  applyVat: z.boolean(),
  status: z.enum(['Draft', 'Outstanding']),
})

function pounds(pence: number) {
  return Math.round(pence) / 100
}

function toInvoice(row: { id: string; ref: string; clientName: string; caseRef: string; amountPence: number; vatPence: number; totalPence: number; status: string; dueDate: string; issuedDate: string; type: string }): InvoiceRecord {
  return {
    id: row.id,
    ref: row.ref,
    client: row.clientName,
    caseRef: row.caseRef,
    amount: pounds(row.amountPence),
    vat: pounds(row.vatPence),
    total: pounds(row.totalPence),
    status: row.status,
    dueDate: row.dueDate,
    issuedDate: row.issuedDate,
    type: row.type,
  }
}

export async function GET() {
  const user = await requireUser()
  if (denied(user)) return user
  const rows = await prisma.invoice.findMany({ orderBy: { issuedDate: 'desc' } })
  return ok(rows.map(toInvoice))
}

export async function POST(request: Request) {
  const user = await requireUser()
  if (denied(user)) return user
  if (!user.createInvoice) return fail('You do not have permission to create invoices.', 403)
  const parsed = createInvoice.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return fail('Enter the client, matter, due date, and amount.', 400)
  const count = await prisma.invoice.count()
  const ref = `INV/2026/${String(150 + count).padStart(4, '0')}`
  const amountPence = Math.round(parsed.data.amount * 100)
  const vatPence = parsed.data.applyVat ? Math.round(amountPence * 0.2) : 0
  const today = new Date().toISOString().slice(0, 10)
  const row = await prisma.invoice.create({
    data: {
      ref,
      clientName: parsed.data.client,
      caseRef: parsed.data.caseRef,
      amountPence,
      vatPence,
      totalPence: amountPence + vatPence,
      status: parsed.data.status,
      dueDate: parsed.data.dueDate,
      issuedDate: today,
      type: parsed.data.type,
    },
  })
  await prisma.auditEvent.create({ data: { actorEmail: user.email, action: 'invoice.create', detail: ref } })
  return ok(toInvoice(row), 201)
}
