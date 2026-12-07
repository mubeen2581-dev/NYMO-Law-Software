import { bandFor, feeRule } from './feeCodes'
import { areaFileName, isoToLaa, submissionPeriod, toCsv } from './format'
import { officeById } from './offices'
import { CLAIM_TAGS, DATE_TAGS, SUBMISSION_TAGS } from './tags'
import type { AreaOfLaw, Claim, MatterStart, SabcState } from './types'
import { errorsOf, validateBatch } from './validate'

export interface ExportResult {
  ok: boolean
  reasons: string[]
  filename: string
  content: string
  claimIds: string[]
  estimatedPayable: number | null
  unpriced: number
  matterStartSchedule: string
}

export function enteredCosts(claim: Claim) {
  const fields = claim.fields
  return ['PROFIT_COST', 'COUNSEL_COST', 'DISBURSEMENTS_AMOUNT', 'DISBURSEMENTS_VAT', 'TRAVEL_COSTS', 'TRAVEL_WAITING_COSTS']
    .reduce((sum, tag) => sum + (Number(fields[tag]) || 0), 0)
}

export function estimatePayable(claim: Claim) {
  const office = officeById(claim.officeId)
  const rule = feeRule(claim.feeCode)
  const disb = (Number(claim.fields.DISBURSEMENTS_AMOUNT) || 0) + (Number(claim.fields.DISBURSEMENTS_VAT) || 0)
  if (!rule || !office) return { amount: null as number | null, basis: 'No published fee for this code. SaBC prices the claim after upload.' }
  if (rule.mediation) {
    const sessions = Number(claim.fields.NUMBER_OF_MEDIATION_SESSIONS || 0)
    const fee = sessions > 1 && rule.mediation.multi != null ? rule.mediation.multi : rule.mediation.single
    return { amount: fee + disb, basis: `Published mediation fee £${fee.toFixed(2)} plus disbursements.` }
  }
  const priced = bandFor(rule, claim.fields.CASE_START_DATE || '', office.london)
  if (!priced) return { amount: null, basis: 'SaBC prices this fee code. The profit-cost field is the cost incurred, not the fee payable.' }
  return { amount: priced.fee + disb, basis: `Published fixed fee £${priced.fee.toFixed(2)} plus disbursements. SaBC calculates the official price.` }
}

function cell(claim: Claim, tag: string) {
  if (tag === 'FEE_CODE') return claim.feeCode
  const value = claim.fields[tag] ?? ''
  if (!value) return ''
  if (DATE_TAGS.has(tag)) return isoToLaa(value)
  return value
}

export function matterStartSchedule(starts: MatterStart[], officeId: string, area: AreaOfLaw, reportingMonth: string) {
  const rows = starts.filter(row => row.officeId === officeId && row.area === area && row.reportingMonth === reportingMonth && row.count > 0)
  const lines = [
    'NYMO Law new matter start schedule',
    'This file is not a SaBC upload. User Guide v1.7 Annex A does not publish a matter-start tag.',
    'Keep these figures with the submission. If the case-management file cannot carry them, send them with a claim amendment after the outcome file is accepted.',
    'category,count',
    ...rows.map(row => `${row.category},${row.count}`),
  ]
  if (!rows.length) lines.push('(none)')
  return lines.join('\r\n') + '\r\n'
}

export function buildCsv(claims: Claim[], officeAccount: string, area: AreaOfLaw, reportingMonth: string, schedule: string) {
  const submission = [officeAccount, submissionPeriod(reportingMonth), area, schedule]
  if (!claims.length) return toCsv([[...SUBMISSION_TAGS], submission])
  const headers = [...SUBMISSION_TAGS, ...CLAIM_TAGS[area]]
  const rows = [headers]
  for (const claim of claims) {
    rows.push([...submission, ...CLAIM_TAGS[area].map(tag => cell(claim, tag))])
  }
  return toCsv(rows)
}

export function prepareExport(state: SabcState, officeId: string, area: AreaOfLaw, reportingMonth: string, approved: boolean, asOf = new Date()): ExportResult {
  const office = officeById(officeId)
  const claims = state.claims.filter(claim => claim.officeId === officeId && claim.area === area && claim.reportingMonth === reportingMonth && claim.included)
  const filename = office ? areaFileName(office.account, area, reportingMonth) : 'SaBC.csv'
  const reasons: string[] = []
  if (!office) reasons.push('Select an office.')
  else if (!office.contracts[area]) reasons.push(`${office.name} has no ${area} schedule for this file.`)
  if (reportingMonth < '2025-04') reasons.push('Submission period is before April 2025.')
  const now = `${asOf.getFullYear()}-${String(asOf.getMonth() + 1).padStart(2, '0')}`
  if (reportingMonth >= now) reasons.push('SaBC rejects a file for the current month or a future month. Submit it in a later month.')
  if (!approved) reasons.push('Approve the export after reviewing the claim lines.')
  const issues = errorsOf(validateBatch(claims, state, asOf))
  if (issues.length) reasons.push(`${issues.length} claim error${issues.length === 1 ? '' : 's'} must be resolved or the claim excluded.`)
  const open = state.submissions.find(row => row.officeId === officeId && row.area === area && row.reportingMonth === reportingMonth && (row.status === 'accepted' || row.status === 'accepted-with-warnings'))
  if (open) reasons.push(`An accepted ${area} submission already exists for this office and month. Use the amendment process. A second file would be rejected as a duplicate.`)
  const pending = state.submissions.find(row => row.officeId === officeId && row.area === area && row.reportingMonth === reportingMonth && row.status === 'exported')
  if (pending) reasons.push('A file for this month is waiting for a portal outcome. Record that outcome before exporting another version.')

  let estimated = 0
  let unpriced = 0
  let anyPrice = false
  for (const claim of claims) {
    const priced = estimatePayable(claim)
    if (priced.amount == null) unpriced += 1
    else {
      estimated += priced.amount
      anyPrice = true
    }
  }
  const content = office && !reasons.length
    ? buildCsv(claims, office.account, area, reportingMonth, office.schedules[area])
    : ''
  if (content && new TextEncoder().encode(content).length > 10 * 1024 * 1024) {
    reasons.push('File is over the SaBC 10MB limit.')
  }
  return {
    ok: reasons.length === 0,
    reasons,
    filename,
    content,
    claimIds: claims.map(claim => claim.id),
    estimatedPayable: anyPrice ? Math.round(estimated * 100) / 100 : null,
    unpriced,
    matterStartSchedule: matterStartSchedule(state.matterStarts, officeId, area, reportingMonth),
  }
}

export function nilExport(state: SabcState, officeId: string, area: AreaOfLaw, reportingMonth: string, asOf = new Date()) {
  const office = officeById(officeId)
  const reasons: string[] = []
  if (!office) reasons.push('Select an office.')
  const now = `${asOf.getFullYear()}-${String(asOf.getMonth() + 1).padStart(2, '0')}`
  if (reportingMonth >= now || reportingMonth < '2025-04') reasons.push('Nil submission period must be a past month from April 2025 onward, and not the current month.')
  const clash = state.submissions.find(row => row.officeId === officeId && row.area === area && row.reportingMonth === reportingMonth && row.status !== 'rejected')
  if (clash) reasons.push('A submission for this office, area and month is already open or accepted.')
  const content = office ? buildCsv([], office.account, area, reportingMonth, office.schedules[area]) : ''
  return {
    ok: reasons.length === 0 && Boolean(office),
    reasons,
    filename: office ? areaFileName(office.account, area, reportingMonth).replace('.csv', '_NIL.csv') : 'SaBC_NIL.csv',
    content,
  }
}
