import type { AreaOfLaw } from './types'

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function submissionPeriod(reportingMonth: string) {
  const [year, month] = reportingMonth.split('-').map(Number)
  return `${MONTHS[month - 1]}-${year}`
}

export function monthLabel(reportingMonth: string) {
  const [year, month] = reportingMonth.split('-').map(Number)
  return `${MONTHS[month - 1]} ${year}`
}

export function previousMonth(from = new Date()) {
  const date = new Date(from.getFullYear(), from.getMonth() - 1, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function currentMonth(from = new Date()) {
  return `${from.getFullYear()}-${String(from.getMonth() + 1).padStart(2, '0')}`
}

export function isoToLaa(iso: string) {
  if (!iso) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return iso
  return `${match[3]}/${match[2]}/${match[1]}`
}

export function ufnFrom(caseStart: string, caseId: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(caseStart)
  if (!match) return ''
  return `${match[3]}${match[2]}${match[1].slice(2)}/${caseId.padStart(3, '0')}`
}

export function ucnFrom(dob: string, forename: string, surname: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob)
  if (!match) return ''
  const initial = (forename.trim()[0] || 'X').toUpperCase()
  const stem = surname.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4).padEnd(4, 'X')
  return `${match[3]}${match[2]}${match[1]}/${initial}/${stem}`
}

export function money(value: number) {
  return value.toFixed(2)
}

export function csvCell(value: string) {
  if (/[",\r\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function toCsv(rows: string[][]) {
  return rows.map(row => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

export function batchKey(officeId: string, area: AreaOfLaw, reportingMonth: string) {
  return `${officeId}|${area}|${reportingMonth}`
}

export function areaFileName(account: string, area: AreaOfLaw, reportingMonth: string) {
  return `SaBC_${account}_${area}_${submissionPeriod(reportingMonth)}.csv`
}
