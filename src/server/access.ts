import type { User } from '@prisma/client'

export type AccessRole = 'manager' | 'solicitor' | 'accounts' | 'support'

export interface SessionUser {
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

function initials(name: string) {
  return name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2)
}

export function toSessionUser(user: User): SessionUser {
  const role = user.roleLabel
  const manager = role === 'Firm Administrator' || role === 'Compliance Officer'
  const accounts = role === 'Accounts Team'
  const solicitor = role === 'Solicitor'
  const accessRole: AccessRole = manager ? 'manager' : accounts ? 'accounts' : solicitor ? 'solicitor' : 'support'
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: accessRole,
    roleLabel: role,
    initials: initials(user.name),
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
