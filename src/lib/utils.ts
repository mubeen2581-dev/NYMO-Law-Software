import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function formatDateTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function generateRef(prefix: string): string {
  const year = new Date().getFullYear()
  const num = Math.floor(Math.random() * 9000) + 1000
  return `${prefix}/${year}/${num}`
}

export const PRACTICE_AREAS = [
  'Criminal Law',
  'Family Law',
  'Immigration',
  'Conveyancing',
  'Civil Litigation',
  'Employment',
  'Personal Injury',
  'Wills & Probate',
  'General Legal Matters',
]

export const CASE_STATUSES = ['Active', 'Pending', 'On Hold', 'Closed', 'Archived']

export const UK_COUNTIES = [
  'Greater London', 'West Midlands', 'Greater Manchester', 'West Yorkshire',
  'Merseyside', 'South Yorkshire', 'Tyne and Wear', 'Essex', 'Kent', 'Hampshire',
  'Surrey', 'Hertfordshire', 'Nottinghamshire', 'Derbyshire', 'Staffordshire',
]
