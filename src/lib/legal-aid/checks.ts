import { prepareExport } from './export'
import { CLAIM_TAGS, SUBMISSION_TAGS } from './tags'
import { seedState } from './seed'
import type { SabcState } from './types'
import { validateClaim } from './validate'

function fail(name: string, detail: string) {
  return `${name}: ${detail}`
}

export function runSabcChecks(asOf = new Date('2026-12-04T12:00:00Z')) {
  const failures: string[] = []
  const state = seedState()
  const expectError = (id: string, field: string) => {
    const claim = state.claims.find(row => row.id === id)
    if (!claim) return failures.push(fail(id, 'missing'))
    const hit = validateClaim(claim, state, asOf).find(issue => issue.severity === 'error' && issue.field === field)
    if (!hit) failures.push(fail(id, `expected an error on ${field}`))
  }
  const expectClean = (id: string) => {
    const claim = state.claims.find(row => row.id === id)
    if (!claim) return failures.push(fail(id, 'missing'))
    const errors = validateClaim(claim, state, asOf).filter(issue => issue.severity === 'error')
    if (errors.length) failures.push(fail(id, errors.map(issue => `${issue.field}: ${issue.message}`).join(' | ')))
  }

  expectError('civ-yates', 'FEE_CODE')
  const yatesState = structuredClone(state) as SabcState
  yatesState.claims.find(row => row.id === 'civ-duplicate')!.included = false
  const yatesErrors = validateClaim(yatesState.claims.find(row => row.id === 'civ-yates')!, yatesState, asOf)
    .filter(issue => issue.severity === 'error')
  if (yatesErrors.length) failures.push(fail('civ-yates', yatesErrors.map(issue => issue.message).join(' | ')))
  expectClean('civ-thompson')
  expectClean('civ-bhm')
  expectClean('crm-robertson')
  expectClean('crm-invc')
  expectClean('med-asst')
  expectClean('med-child')
  expectError('civ-duplicate', 'FEE_CODE')
  expectError('civ-missing', 'UCN')
  expectError('civ-missing', 'CLIENT_SURNAME')
  expectError('civ-bad-ufn', 'UFN')
  expectError('crm-bad-code', 'FEE_CODE')
  expectError('crm-wrong-office', 'account')
  expectError('med-missing-client2', 'CLIENT2_FORENAME')
  expectError('crm-oct-rejected', 'FEE_CODE')

  const blocked = prepareExport(state, 'lon', 'Civil', '2026-11', true, asOf)
  if (blocked.ok) failures.push(fail('blocked', 'November civil export should stop while invalid lines are included'))

  const clean = structuredClone(state) as SabcState
  for (const claim of clean.claims) {
    if (['civ-duplicate', 'civ-missing', 'civ-bad-ufn'].includes(claim.id)) claim.included = false
  }
  clean.approvals['lon|Civil|2026-11'] = { at: asOf.toISOString(), by: 'check' }
  const exported = prepareExport(clean, 'lon', 'Civil', '2026-11', true, asOf)
  if (!exported.ok) failures.push(fail('export', exported.reasons.join('; ')))
  if (!exported.content.includes('FEE_CODE')) failures.push(fail('export', 'missing FEE_CODE header'))
  if (!exported.content.includes('1A123B')) failures.push(fail('export', 'missing office account'))
  if (!exported.content.includes('Nov-2026')) failures.push(fail('export', 'submission period is not MMM-YYYY'))
  if (!exported.content.includes('FVP010') || !exported.content.includes('HOUS')) failures.push(fail('export', 'expected two civil fee codes'))
  if (exported.content.includes('FGCR1') || exported.content.includes('PROE1')) failures.push(fail('export', 'civil file contains another area'))
  if (exported.content.includes('2B456C')) failures.push(fail('export', 'file contains a second office'))
  if (/\bnull\b/i.test(exported.content)) failures.push(fail('export', 'file contains null'))
  if (!exported.content.includes('18/11/2026')) failures.push(fail('export', 'date is not DD/MM/YYYY'))
  const headers = exported.content.split('\r\n')[0].split(',')
  const allowed = new Set<string>([...SUBMISSION_TAGS, ...CLAIM_TAGS.Civil])
  for (const header of headers) {
    if (!allowed.has(header)) failures.push(fail('export', `unsupported tag ${header}`))
  }
  const dataRows = exported.content.trim().split('\r\n').slice(1)
  if (dataRows.length !== 2) failures.push(fail('export', `expected 2 claim rows, got ${dataRows.length}`))

  const crime = structuredClone(state) as SabcState
  for (const claim of crime.claims) {
    if (claim.area === 'Crime' && claim.reportingMonth === '2026-11' && claim.id !== 'crm-robertson' && claim.id !== 'crm-invc') claim.included = false
  }
  const crimeFile = prepareExport(crime, 'lon', 'Crime', '2026-11', true, asOf)
  if (!crimeFile.ok) failures.push(fail('crime', crimeFile.reasons.join('; ')))
  if (crimeFile.content.includes('FVP010')) failures.push(fail('crime', 'crime file contains a civil code'))

  const mediation = structuredClone(state) as SabcState
  mediation.claims.find(row => row.id === 'med-missing-client2')!.included = false
  const medFile = prepareExport(mediation, 'lon', 'Mediation', '2026-11', true, asOf)
  if (!medFile.ok) failures.push(fail('mediation', medFile.reasons.join('; ')))
  if (!medFile.content.includes('ASST') || !medFile.content.includes('MDCS2S')) failures.push(fail('mediation', 'missing mediation fee codes'))

  const accepted = prepareExport(state, 'lon', 'Civil', '2026-10', true, asOf)
  if (accepted.ok) failures.push(fail('accepted', 'October civil should not export again'))

  const corrected = structuredClone(state) as SabcState
  const khan = corrected.claims.find(row => row.id === 'crm-oct-rejected')!
  khan.feeCode = 'PROE1'
  khan.fields.FEE_CODE = 'PROE1'
  const revised = prepareExport(corrected, 'lon', 'Crime', '2026-10', true, asOf)
  if (!revised.ok) failures.push(fail('revised', revised.reasons.join('; ')))
  if (revised.content.includes('FGCR1')) failures.push(fail('revised', 'old fee code still in the file'))

  return failures
}
