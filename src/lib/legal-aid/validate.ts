import { RULES_VERSION, bandFor, feeRule } from './feeCodes'
import { ACCOUNT_PATTERN, officeById } from './offices'
import { DATE_TAGS, NUMBER_TAGS, BOOLEAN_TAGS, CLAIM_TAGS, requiredTags } from './tags'
import type { Claim, FieldIssue, SabcState, Submission } from './types'

const POSTCODE = /^(NFA|[A-Z]{1,2}\d[A-Z\d]?\s\d[A-Z]{2})$/i
const UCN = /^\d{8}\/[A-Z]\/[A-Z]{4}$/
const UFN = /^\d{6}\/\d{3}$/
const STAGE_DISBURSEMENT = new Set(['MHLDIS', 'ILHSD', 'ICSSD'])

function issue(claim: Claim, field: string, message: string, severity: 'error' | 'warning' = 'error'): FieldIssue {
  return { claimId: claim.id, matterRef: claim.matterRef, field, message, severity }
}

function monthOf(iso: string) {
  return iso.slice(0, 7)
}

function addMonths(isoMonth: string, delta: number) {
  const [year, month] = isoMonth.split('-').map(Number)
  const date = new Date(year, month - 1 + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function claimIdentity(claim: Claim, account: string) {
  const fields = claim.fields
  return [
    account.trim().toUpperCase(),
    (fields.CLIENT_SURNAME || '').trim().toUpperCase(),
    (fields.CLIENT_FORENAME || '').trim().toUpperCase(),
    (fields.UFN || '').trim().toUpperCase(),
    claim.feeCode.trim().toUpperCase(),
    (fields.UCN || '').trim().toUpperCase(),
  ].join('|')
}

export function duplicateKeys(claims: Claim[], submissions: Submission[]) {
  const accepted = new Set<string>()
  for (const submission of submissions) {
    if (submission.status !== 'accepted' && submission.status !== 'accepted-with-warnings') continue
    for (const id of submission.claimIds) {
      const claim = claims.find(row => row.id === id)
      const office = officeById(submission.officeId)
      if (claim && office) accepted.add(claimIdentity(claim, office.account))
    }
  }
  return accepted
}

export function validateClaim(claim: Claim, state: SabcState, asOf = new Date()): FieldIssue[] {
  const issues: FieldIssue[] = []
  const office = officeById(claim.officeId)
  const fields = claim.fields
  const rule = feeRule(claim.feeCode)

  if (!office) {
    issues.push(issue(claim, 'account', 'Claim is not linked to an LAA office.'))
    return issues
  }
  if (!office.contracts[claim.area]) {
    issues.push(issue(claim, 'areaOfLaw', `${office.name} has no ${claim.area} contract.`))
  }

  const account = (claim.accountOverride || office.account).toUpperCase()
  if (!ACCOUNT_PATTERN.test(account)) {
    issues.push(issue(claim, 'account', `Office account ${account} is not in the NANNNA form. Use a zero, not the letter O.`))
  }
  if (claim.accountOverride && claim.accountOverride.toUpperCase() !== office.account) {
    issues.push(issue(claim, 'account', `Account ${claim.accountOverride} does not match ${office.name} (${office.account}).`))
  }

  if (claim.reportingMonth < '2025-04') {
    issues.push(issue(claim, 'submissionPeriod', 'SaBC does not accept a submission period before April 2025.'))
  }
  const concluded = fields.WORK_CONCLUDED_DATE || fields.MED_CONCLUDED_DATE || ''
  if (concluded && monthOf(concluded) !== claim.reportingMonth) {
    issues.push(issue(claim, concludedField(claim), `Concluded date ${concluded} is outside reporting month ${claim.reportingMonth}.`))
  }
  if (concluded && concluded > asOf.toISOString().slice(0, 10)) {
    issues.push(issue(claim, claim.area === 'Mediation' ? 'MED_CONCLUDED_DATE' : 'WORK_CONCLUDED_DATE', 'Concluded date is in the future.'))
  }

  if (!rule) {
    issues.push(issue(claim, 'FEE_CODE', `${claim.feeCode || '(blank)'} is not in the loaded SaBC fee table (${RULES_VERSION}).`))
  } else if (rule.area !== claim.area) {
    issues.push(issue(claim, 'FEE_CODE', `${rule.code} is a ${rule.area} fee code and cannot be used on a ${claim.area} claim.`))
  } else {
    if (rule.stageField && rule.stageValue && fields[rule.stageField] && fields[rule.stageField] !== rule.stageValue) {
      issues.push(issue(claim, rule.stageField, `${rule.code} must be reported with ${rule.stageField} ${rule.stageValue}.`))
    }
    if (rule.matterTypes1?.length && fields.matterType) {
      const mt1 = fields.matterType.split(':')[0]
      if (!rule.matterTypes1.includes(mt1)) {
        issues.push(issue(claim, 'matterType', `${mt1} is not a matter type 1 published for ${rule.code}.`))
      }
    }
    if (rule.outcomes?.length && fields.OUTCOME_CODE && !rule.outcomes.includes(fields.OUTCOME_CODE)) {
      issues.push(issue(claim, 'OUTCOME_CODE', `${fields.OUTCOME_CODE} is not a published outcome for ${rule.code}.`))
    }
    if (rule.standardFeeCategory && fields.STANDARD_FEE_CAT && fields.STANDARD_FEE_CAT !== rule.standardFeeCategory) {
      issues.push(issue(claim, 'STANDARD_FEE_CAT', `${rule.code} uses standard fee category ${rule.standardFeeCategory}.`))
    }
    if (rule.repOrderOnOrAfter && fields.REP_ORDER_DATE && fields.REP_ORDER_DATE < rule.repOrderOnOrAfter) {
      issues.push(issue(claim, 'REP_ORDER_DATE', `${rule.code} applies to representation orders dated on or after ${rule.repOrderOnOrAfter}.`))
    }
  }

  if (/\s|,/.test(claim.feeCode)) {
    issues.push(issue(claim, 'FEE_CODE', 'Each claim must contain one fee code.'))
  }

  for (const tag of Object.keys(fields)) {
    if (!CLAIM_TAGS[claim.area].includes(tag)) {
      issues.push(issue(claim, tag, `${tag} is not an accepted ${claim.area} tag in User Guide v1.7 Annex A.`))
    }
    if (fields[tag].toLowerCase() === 'null') {
      issues.push(issue(claim, tag, 'Leave an unused field blank. SaBC rejects the value null.'))
    }
  }

  for (const tag of requiredTags(claim.area, claim.feeCode)) {
    if (!String(fields[tag] ?? '').trim()) issues.push(issue(claim, tag, `${tag} is required for this claim.`))
  }

  for (const tag of Array.from(DATE_TAGS)) {
    const value = fields[tag]
    if (value && !/^\d{4}-\d{2}-\d{2}$/.test(value)) issues.push(issue(claim, tag, `${tag} must be a real date.`))
  }
  for (const tag of Array.from(NUMBER_TAGS)) {
    const value = fields[tag]
    if (value && !/^\d+(\.\d{1,2})?$/.test(value)) issues.push(issue(claim, tag, `${tag} must be a number, without a currency symbol.`))
  }
  for (const tag of Array.from(BOOLEAN_TAGS)) {
    const value = fields[tag]
    if (value && value !== 'Y' && value !== 'N') issues.push(issue(claim, tag, `${tag} must be Y or N.`))
  }

  if (fields.UCN && !UCN.test(fields.UCN)) issues.push(issue(claim, 'UCN', 'UCN must be ddmmyyyy/A/AAAA, for example 14031985/J/ROBE.'))
  if (fields.CLIENT2_UCN && !UCN.test(fields.CLIENT2_UCN)) issues.push(issue(claim, 'CLIENT2_UCN', 'Client 2 UCN must be ddmmyyyy/A/AAAA.'))
  if (fields.UFN && !UFN.test(fields.UFN)) issues.push(issue(claim, 'UFN', 'UFN must be ddmmyy/NNN, combining the case start date and the case id.'))
  if (fields.UFN && fields.CASE_START_DATE) {
    const start = fields.CASE_START_DATE
    const expected = `${start.slice(8, 10)}${start.slice(5, 7)}${start.slice(2, 4)}`
    if (!fields.UFN.startsWith(expected + '/')) {
      issues.push(issue(claim, 'UFN', 'UFN date does not match the case start date.'))
    }
  }
  if (fields.CLIENT_POST_CODE && !POSTCODE.test(fields.CLIENT_POST_CODE)) {
    issues.push(issue(claim, 'CLIENT_POST_CODE', 'Postcode must be a full UK postcode or NFA.'))
  }
  if (fields.CLIENT2_POST_CODE && !POSTCODE.test(fields.CLIENT2_POST_CODE)) {
    issues.push(issue(claim, 'CLIENT2_POST_CODE', 'Client 2 postcode must be a full UK postcode or NFA.'))
  }
  for (const tag of ['CLIENT_FORENAME', 'CLIENT_SURNAME', 'CLIENT2_FORENAME', 'CLIENT2_SURNAME']) {
    if (fields[tag] && /[^\x20-\x7E]/.test(fields[tag])) {
      issues.push(issue(claim, tag, 'Retype this name in plain letters. SaBC rejects names stored in a non-UTF-8 encoding.'))
    }
  }
  if (fields.OUTREACH && !/^\d{3}$/.test(fields.OUTREACH)) issues.push(issue(claim, 'OUTREACH', 'Outreach must be three digits, for example 000 for the main office.'))
  if (fields.REFERRAL && !/^(02|04|05|06|07|08|09|10)$/.test(fields.REFERRAL)) {
    issues.push(issue(claim, 'REFERRAL', 'Referral must be one of the published codes 02, 04, 05, 06, 07, 08, 09 or 10.'))
  }
  if (fields.CASE_START_DATE && concluded && fields.CASE_START_DATE > concluded) {
    issues.push(issue(claim, 'CASE_START_DATE', 'Case start date is after the concluded date.'))
  }

  if (STAGE_DISBURSEMENT.has(claim.feeCode) && fields.CASE_START_DATE) {
    const earliest = addMonths(claim.reportingMonth, -3)
    if (monthOf(fields.CASE_START_DATE) > earliest) {
      issues.push(issue(claim, 'CASE_START_DATE', 'A stage disbursement claim must be three or more months after the case start date.'))
    }
  }

  const profit = Number(fields.PROFIT_COST || 0)
  const counsel = Number(fields.COUNSEL_COST || 0)
  const disb = Number(fields.DISBURSEMENTS_AMOUNT || 0)
  const disbVat = Number(fields.DISBURSEMENTS_VAT || 0)
  if (disbVat > disb * 0.2 + 0.001) {
    issues.push(issue(claim, 'DISBURSEMENTS_VAT', 'Disbursement VAT is above 20% of net disbursements. SaBC will cap it and raise a warning.', 'warning'))
  }
  if (rule) {
    const priced = bandFor(rule, fields.CASE_START_DATE || '', office.london)
    if (priced?.escape != null && profit + counsel > priced.escape) {
      issues.push(issue(claim, 'PROFIT_COST', `Entered profit and counsel costs exceed the published escape threshold of £${priced.escape.toFixed(2)}. SaBC will flag an escape case.`, 'warning'))
    }
  }

  const seen = new Map<string, string>()
  for (const other of state.claims) {
    if (other.id === claim.id || !other.included) continue
    if (other.officeId !== claim.officeId) continue
    const key = claimIdentity(other, office.account)
    seen.set(key, other.matterRef)
  }
  const ownKey = claimIdentity(claim, office.account)
  if (claim.included && seen.get(ownKey) && seen.get(ownKey) !== claim.matterRef) {
    issues.push(issue(claim, 'FEE_CODE', `Duplicate of ${seen.get(ownKey)}. SaBC matches office, client name, UFN, fee code and UCN.`))
  }
  if (claim.included && duplicateKeys(state.claims, state.submissions).has(ownKey)) {
    const voided = state.amendments.some(row => {
      if (!row.voidRequested || row.status !== 'processed') return false
      const source = state.claims.find(item => item.id === row.claimId)
      return Boolean(source && claimIdentity(source, office.account) === ownKey)
    })
    if (!voided) {
      issues.push(issue(claim, 'FEE_CODE', 'This claim matches a line on an accepted SaBC submission. Void it through the amendment process before it is billed again.'))
    }
  }

  if (claim.rulesVersion !== RULES_VERSION) {
    issues.push(issue(claim, 'FEE_CODE', 'This claim was coded on an older fee-table version. Review the fee code before export.', 'warning'))
  }

  return issues
}

function concludedField(claim: Claim) {
  return claim.area === 'Mediation' ? 'MED_CONCLUDED_DATE' : 'WORK_CONCLUDED_DATE'
}

export function validateBatch(claims: Claim[], state: SabcState, asOf = new Date()) {
  return claims.filter(claim => claim.included).flatMap(claim => validateClaim(claim, state, asOf))
}

export function errorsOf(issues: FieldIssue[]) {
  return issues.filter(issue => issue.severity === 'error')
}
