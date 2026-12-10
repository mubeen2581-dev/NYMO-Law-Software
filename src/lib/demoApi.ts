import { getInitials } from '@/lib/utils'
import { seedState } from '@/lib/legal-aid/seed'
import type { SabcState } from '@/lib/legal-aid/types'
import { mockCases, mockClients, mockInvoices, mockStaff, mockTimeEntries } from '@/lib/mockData'
import type { ClientRecord, InvoiceRecord, MatterRecord, StaffRecord, TimeRecord } from '@/lib/records'
import type { AccessRole } from '@/lib/access'

const USER_KEY = 'nymo-static-user'
const MODE_KEY = 'nymo-static-mode'

const ACCOUNTS = [
  { name: 'Sarah Johnson', roleLabel: 'Solicitor', email: 'sarah.johnson@nymolaw.co.uk' },
  { name: 'David Chen', roleLabel: 'Solicitor', email: 'david.chen@nymolaw.co.uk' },
  { name: 'Priya Sharma', roleLabel: 'Solicitor', email: 'priya.sharma@nymolaw.co.uk' },
  { name: 'Michael Brown', roleLabel: 'Paralegal', email: 'm.brown@nymolaw.co.uk' },
  { name: 'Lisa Wang', roleLabel: 'Legal Secretary', email: 'l.wang@nymolaw.co.uk' },
  { name: 'Robert Ahmed', roleLabel: 'Firm Administrator', email: 'r.ahmed@nymolaw.co.uk' },
  { name: 'Accounts Team', roleLabel: 'Accounts Team', email: 'accounts@nymolaw.co.uk' },
]

type DemoUser = {
  id: string
  email: string
  name: string
  role: AccessRole
  roleLabel: string
  initials: string
  firmWide: boolean
  viewAccounts: boolean
  createClient: boolean
  createMatter: boolean
  recordTime: boolean
  createInvoice: boolean
  legalAid: boolean
  manageStaff: boolean
}

let clients: ClientRecord[] = mockClients.map(row => ({ ...row }))
let matters: MatterRecord[] = mockCases.map(row => ({ ...row }))
let staff: StaffRecord[] = mockStaff.map(row => ({ ...row, practiceAreas: [...row.practiceAreas] }))
let invoices: InvoiceRecord[] = mockInvoices.map(row => ({ ...row }))
let time: TimeRecord[] = mockTimeEntries.map(row => ({ ...row }))
let aid: SabcState | null = null

function browserStorage() {
  if (typeof window === 'undefined') return null
  return window.sessionStorage
}

function readMode(): 'demo' | 'live' {
  return browserStorage()?.getItem(MODE_KEY) === 'live' ? 'live' : 'demo'
}

function sessionUser(): DemoUser | null {
  const email = browserStorage()?.getItem(USER_KEY)
  const account = ACCOUNTS.find(row => row.email === email)
  if (!account) return null
  return toUser(account)
}

function toUser(account: (typeof ACCOUNTS)[number]): DemoUser {
  const role = account.roleLabel
  const manager = role === 'Firm Administrator' || role === 'Compliance Officer'
  const accounts = role === 'Accounts Team'
  const solicitor = role === 'Solicitor'
  const accessRole: AccessRole = manager ? 'manager' : accounts ? 'accounts' : solicitor ? 'solicitor' : 'support'
  return {
    id: account.email,
    email: account.email,
    name: account.name,
    role: accessRole,
    roleLabel: role,
    initials: getInitials(account.name),
    firmWide: manager || accounts,
    viewAccounts: manager || accounts,
    createClient: manager || solicitor || role === 'Legal Secretary',
    createMatter: manager || solicitor,
    recordTime: manager || solicitor || role === 'Paralegal',
    createInvoice: manager || solicitor || accounts,
    legalAid: manager || solicitor,
    manageStaff: manager,
  }
}

function requireUser() {
  const user = sessionUser()
  if (!user) throw new Error('Sign in to continue.')
  return user
}

function emptyAid(): SabcState {
  return { version: 1, claims: [], matterStarts: [], submissions: [], amendments: [], approvals: {} }
}

function aidState() {
  if (readMode() === 'live') return emptyAid()
  if (!aid) aid = seedState()
  return aid
}

function bodyOf(init?: RequestInit): Record<string, unknown> {
  if (typeof init?.body !== 'string') return {}
  try {
    const parsed = JSON.parse(init.body) as unknown
    return parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : {}
  } catch {
    return {}
  }
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export async function demoApi<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || 'GET').toUpperCase()
  const url = path.split('?')[0]
  const body = bodyOf(init)
  const live = readMode() === 'live'

  if (url === '/api/auth/login' && method === 'POST') {
    const email = text(body.email).toLowerCase()
    const account = ACCOUNTS.find(row => row.email === email)
    if (!account || text(body.password) !== 'password') throw new Error('Those credentials were not recognised.')
    browserStorage()?.setItem(USER_KEY, account.email)
    return { ok: true } as T
  }

  if (url === '/api/auth/logout' && method === 'POST') {
    browserStorage()?.removeItem(USER_KEY)
    return { ok: true } as T
  }

  if (url === '/api/auth/session' && method === 'GET') {
    return { user: requireUser() } as T
  }

  if (url === '/api/mode' && method === 'GET') {
    requireUser()
    return { mode: readMode() } as T
  }

  if (url === '/api/mode' && method === 'POST') {
    const user = requireUser()
    if (!user.manageStaff) throw new Error('Only a firm administrator can change the data mode.')
    const mode = body.mode === 'live' ? 'live' : body.mode === 'demo' ? 'demo' : ''
    if (!mode) throw new Error('Choose development or production.')
    browserStorage()?.setItem(MODE_KEY, mode)
    return { mode } as T
  }

  if (url === '/api/clients' && method === 'GET') {
    requireUser()
    return (live ? [] : clients) as T
  }

  if (url === '/api/clients' && method === 'POST') {
    const user = requireUser()
    if (!user.createClient) throw new Error('You do not have permission to add clients.')
    const name = text(body.name)
    const email = text(body.email).toLowerCase()
    const type = body.type === 'Business' ? 'Business' : 'Individual'
    if (name.length < 2 || !email.includes('@')) throw new Error('Enter the client name, type, and a valid email.')
    const created: ClientRecord = {
      id: `demo-${Date.now()}`,
      ref: `CL/2026/${String(100 + clients.length).padStart(4, '0')}`,
      name,
      type,
      email,
      phone: text(body.phone),
      address: text(body.address),
      dob: text(body.dob),
      status: 'Active',
      amlStatus: 'Pending',
      cases: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    clients = [...clients, created]
    return created as T
  }

  if (url === '/api/matters' && method === 'GET') {
    requireUser()
    return (live ? [] : matters) as T
  }

  if (url === '/api/staff' && method === 'GET') {
    requireUser()
    return (live ? [] : staff) as T
  }

  if (url === '/api/time' && method === 'GET') {
    requireUser()
    return (live ? [] : time) as T
  }

  if (url === '/api/time' && method === 'POST') {
    const user = requireUser()
    if (!user.recordTime) throw new Error('You do not have permission to record time.')
    const caseRef = text(body.caseRef)
    if (!matters.some(row => row.ref === caseRef)) throw new Error('That matter reference is not on file.')
    const hours = Number(body.hours)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text(body.date)) || text(body.description).length < 3 || !(hours > 0)) {
      throw new Error('Enter a date, case, description, and hours.')
    }
    const rate = user.name === 'Priya Sharma' ? 195 : user.roleLabel === 'Solicitor' ? 185 : user.roleLabel === 'Paralegal' ? 125 : user.roleLabel === 'Legal Secretary' ? 95 : 185
    const created: TimeRecord = {
      id: `time-${Date.now()}`,
      date: text(body.date),
      solicitor: user.name,
      client: text(body.client),
      caseRef,
      description: text(body.description),
      hours,
      rate,
      chargeable: Boolean(body.chargeable),
      billed: false,
    }
    time = [created, ...time]
    return created as T
  }

  if (url === '/api/invoices' && method === 'GET') {
    requireUser()
    return (live ? [] : invoices) as T
  }

  if (url === '/api/invoices' && method === 'POST') {
    const user = requireUser()
    if (!user.createInvoice) throw new Error('You do not have permission to create invoices.')
    const amount = Number(body.amount)
    const dueDate = text(body.dueDate)
    if (text(body.client).length < 2 || text(body.caseRef).length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || !(amount > 0)) {
      throw new Error('Enter the client, matter, due date, and amount.')
    }
    const vat = body.applyVat ? Math.round(amount * 20) / 100 : 0
    const created: InvoiceRecord = {
      id: `inv-${Date.now()}`,
      ref: `INV/2026/${String(150 + invoices.length).padStart(4, '0')}`,
      client: text(body.client),
      caseRef: text(body.caseRef),
      amount,
      vat,
      total: Math.round((amount + vat) * 100) / 100,
      status: body.status === 'Draft' ? 'Draft' : 'Outstanding',
      dueDate,
      issuedDate: new Date().toISOString().slice(0, 10),
      type: text(body.type) || 'Invoice',
    }
    invoices = [created, ...invoices]
    return created as T
  }

  if (url === '/api/legal-aid' && method === 'GET') {
    requireUser()
    return aidState() as T
  }

  if (url === '/api/legal-aid' && method === 'PUT') {
    requireUser()
    if (!live) aid = body as unknown as SabcState
    return { ok: true } as T
  }

  if (url === '/api/legal-aid/reset' && method === 'POST') {
    requireUser()
    aid = live ? emptyAid() : seedState()
    return (live ? emptyAid() : aid) as T
  }

  throw new Error('The request could not be completed.')
}
