import { getSessionEmail } from '@/lib/auth'
import { mockStaff } from '@/lib/mockData'
import { getInitials } from '@/lib/utils'

export type AccessRole = 'manager' | 'solicitor' | 'accounts' | 'support'

export interface Access {
  name: string
  email: string
  initials: string
  role: AccessRole
  roleLabel: string
  firmWide: boolean
  viewAccounts: boolean
  createClient: boolean
  createMatter: boolean
  recordTime: boolean
  createInvoice: boolean
  legalAid: boolean
}

const KNOWN: Record<string, { name: string; roleLabel: string }> = {
  'andrew.johnson@nymolaw.co.uk': { name: 'Andrew Johnson', roleLabel: 'Solicitor' },
  'sam.gibbs@nymolaw.co.uk': { name: 'Sam Gibbs', roleLabel: 'Solicitor' },
  'accounts@nymolaw.co.uk': { name: 'Accounts Team', roleLabel: 'Accounts Team' },
}

function permissionsFor(roleLabel: string): Omit<Access, 'name' | 'email' | 'initials' | 'roleLabel'> {
  if (roleLabel === 'Firm Administrator' || roleLabel === 'Compliance Officer') {
    return {
      role: 'manager',
      firmWide: true,
      viewAccounts: true,
      createClient: true,
      createMatter: true,
      recordTime: true,
      createInvoice: true,
      legalAid: true,
    }
  }
  if (roleLabel === 'Accounts Team') {
    return {
      role: 'accounts',
      firmWide: true,
      viewAccounts: true,
      createClient: false,
      createMatter: false,
      recordTime: false,
      createInvoice: true,
      legalAid: false,
    }
  }
  if (roleLabel === 'Solicitor') {
    return {
      role: 'solicitor',
      firmWide: false,
      viewAccounts: false,
      createClient: true,
      createMatter: true,
      recordTime: true,
      createInvoice: true,
      legalAid: true,
    }
  }
  return {
    role: 'support',
    firmWide: false,
    viewAccounts: false,
    createClient: roleLabel === 'Legal Secretary',
    createMatter: false,
    recordTime: roleLabel === 'Paralegal',
    createInvoice: false,
    legalAid: false,
  }
}

export function resolveAccess(email?: string | null): Access {
  const mail = (email || 'sarah.johnson@nymolaw.co.uk').trim().toLowerCase()
  const staff = mockStaff.find(s => s.email.toLowerCase() === mail)
  const known = KNOWN[mail]
  const roleLabel = staff?.role || known?.roleLabel || 'Solicitor'
  const name = staff?.name || known?.name || 'Sarah Johnson'
  return {
    name,
    email: staff?.email || known && mail || 'sarah.johnson@nymolaw.co.uk',
    initials: getInitials(name),
    roleLabel,
    ...permissionsFor(roleLabel),
  }
}

export function currentAccess(): Access {
  return resolveAccess(getSessionEmail())
}
