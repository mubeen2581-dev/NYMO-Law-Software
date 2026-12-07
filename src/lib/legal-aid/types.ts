export type AreaOfLaw = 'Civil' | 'Crime' | 'Mediation'

/** Reporting month stored as YYYY-MM. SaBC period text is MMM-YYYY, for example Nov-2026. */
export type ReportingMonth = string

export interface Office {
  id: string
  name: string
  /** LAA office account. Shape NANNNA, for example 1A123B. The letter O is not a zero. */
  account: string
  london: boolean
  schedules: Record<AreaOfLaw, string>
  contracts: Record<AreaOfLaw, boolean>
}

export interface FeeBand {
  effectiveFrom: string
  effectiveTo?: string
  london: number
  nonLondon: number
  escapeLondon?: number | null
  escapeNonLondon?: number | null
}

export interface FeeRule {
  code: string
  area: AreaOfLaw
  category: string
  description: string
  stageField?: 'CASE_STAGE_LEVEL' | 'matterType'
  stageValue?: string
  matterTypes1?: string[]
  outcomes?: string[]
  standardFeeCategory?: string
  repOrderOnOrAfter?: string
  repOrderBefore?: string
  client2Required?: boolean
  /** Published fixed fees from the civil or mediation reporting guidance. Crime standard fees are priced by SaBC. */
  fees?: FeeBand[]
  mediation?: { single: number; multi: number | null }
  source: string
}

export interface Claim {
  id: string
  matterRef: string
  officeId: string
  area: AreaOfLaw
  category: string
  reportingMonth: ReportingMonth
  solicitor: string
  feeCode: string
  feeCodeOverridden: boolean
  rulesVersion: string
  /** Accepted SaBC tags for this claim. Dates are ISO yyyy-mm-dd. Costs are decimal strings. */
  fields: Record<string, string>
  included: boolean
  /** When set, the claim is pinned to an office account that may not match the matter office. */
  accountOverride?: string
}

export interface MatterStart {
  id: string
  officeId: string
  area: 'Civil' | 'Mediation'
  reportingMonth: ReportingMonth
  category: string
  count: number
}

export type SubmissionStatus = 'exported' | 'accepted' | 'accepted-with-warnings' | 'rejected'

export type PaymentStatus = 'not-submitted' | 'awaiting' | 'part-paid' | 'paid' | 'reconciled'

export interface Submission {
  id: string
  officeId: string
  area: AreaOfLaw
  reportingMonth: ReportingMonth
  filename: string
  format: 'csv'
  content: string
  exportedAt: string
  exportedBy: string
  version: number
  status: SubmissionStatus
  submittedAt?: string
  laaReference?: string
  reportedValue?: number
  calculatedValue?: number
  portalErrors?: string
  paymentStatus: PaymentStatus
  claimIds: string[]
}

export interface Amendment {
  id: string
  claimId: string
  area: AreaOfLaw
  form: 'Civil SaBC Amendment' | 'Crime SaBC Amendment' | 'Mediation SaBC Amendment'
  reason: string
  requestedAt: string
  requestedBy: string
  status: 'draft' | 'sent' | 'processed'
  /** Void the accepted line, then rebilling waits for a later month. */
  voidRequested: boolean
}

export interface SabcState {
  version: number
  claims: Claim[]
  matterStarts: MatterStart[]
  submissions: Submission[]
  amendments: Amendment[]
  approvals: Record<string, { at: string; by: string }>
}

export interface FieldIssue {
  claimId: string
  matterRef: string
  field: string
  severity: 'error' | 'warning'
  message: string
}

export interface BatchKey {
  officeId: string
  area: AreaOfLaw
  reportingMonth: ReportingMonth
}
