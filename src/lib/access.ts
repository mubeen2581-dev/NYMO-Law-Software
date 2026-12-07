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

const EMPTY: Access = {
  name: '',
  email: '',
  initials: '',
  role: 'support',
  roleLabel: '',
  firmWide: false,
  viewAccounts: false,
  createClient: false,
  createMatter: false,
  recordTime: false,
  createInvoice: false,
  legalAid: false,
}

let cached: Access | null = null

export function setCachedAccess(access: Access | null) {
  cached = access
}

export function accessFromSession(user: {
  name: string
  email: string
  initials: string
  roleLabel: string
  role?: AccessRole
  firmWide: boolean
  viewAccounts: boolean
  createClient: boolean
  createMatter: boolean
  recordTime: boolean
  createInvoice: boolean
  legalAid: boolean
}): Access {
  return {
    name: user.name,
    email: user.email,
    initials: user.initials || getInitials(user.name),
    role: user.role || permissionsFor(user.roleLabel).role,
    roleLabel: user.roleLabel,
    firmWide: user.firmWide,
    viewAccounts: user.viewAccounts,
    createClient: user.createClient,
    createMatter: user.createMatter,
    recordTime: user.recordTime,
    createInvoice: user.createInvoice,
    legalAid: user.legalAid,
  }
}

export function currentAccess(): Access {
  return cached || EMPTY
}
