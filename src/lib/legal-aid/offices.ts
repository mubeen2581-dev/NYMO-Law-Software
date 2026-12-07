import type { Office } from './types'

/**
 * Schedule numbers follow the formats published in the SaBC FAQ (May 2026):
 * Crime CRM/NANNNA/25, Civil NANNNA/2024/02, Mediation NANNNA/MEDI2024/02
 * for the schedule running September 2025 to August 2026.
 * Replace these with the firm's live schedule references.
 */
export const OFFICES: Office[] = [
  {
    id: 'lon',
    name: 'London',
    account: '1A123B',
    london: true,
    schedules: {
      Civil: '1A123B/2024/02',
      Crime: 'CRM/1A123B/25',
      Mediation: '1A123B/MEDI2024/02',
    },
    contracts: { Civil: true, Crime: true, Mediation: true },
  },
  {
    id: 'bhm',
    name: 'Birmingham',
    account: '2B456C',
    london: false,
    schedules: {
      Civil: '2B456C/2024/02',
      Crime: 'CRM/2B456C/25',
      Mediation: '2B456C/MEDI2024/02',
    },
    contracts: { Civil: true, Crime: true, Mediation: false },
  },
]

export function officeById(id: string) {
  return OFFICES.find(office => office.id === id)
}

export const ACCOUNT_PATTERN = /^[0-9][A-Z][0-9]{3}[A-Z]$/
