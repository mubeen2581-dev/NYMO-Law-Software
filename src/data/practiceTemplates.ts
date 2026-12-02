import type { CriticalDate, FundingType, LegalMatter, MatterInfo } from './mockMatters'

export type FieldSpec = {
  label: string
  kind: 'text' | 'select'
  options?: string[]
}

type Stage = { stage: string; items: string[] }

type Template = {
  fields: FieldSpec[]
  dates: string[]
  documents: string[]
  workflow: Stage[]
  parties: { client: string; other: string; solicitor: string; court: string }
}

const tenure: FieldSpec = { label: 'Tenure', kind: 'select', options: ['Freehold', 'Leasehold'] }
const side: FieldSpec = { label: 'Buyer / seller', kind: 'select', options: ['Buyer', 'Seller'] }

const conveyancingWorkflow: Stage[] = [
  { stage: 'Onboarding', items: ['Client care letter sent', 'ID and source of funds', 'Conflict check cleared'] },
  { stage: 'Searches', items: ['Local search ordered', 'Water and drainage search', 'Environmental search'] },
  { stage: 'Enquiries', items: ['Protocol forms received', 'Enquiries raised', 'Replies approved'] },
  { stage: 'Exchange', items: ['Contract approved', 'Deposit received', 'Exchange completed'] },
  { stage: 'Completion', items: ['Completion statement agreed', 'Funds sent', 'Keys released'] },
  { stage: 'Registration', items: ['AP1 submitted', 'Title updated', 'File ready to close'] },
]

const templates: { test: (area: LegalMatter['practiceArea'], type: string) => boolean; template: Template }[] = [
  {
    test: (_area, type) => /divorce/i.test(type) && /contest/i.test(type),
    template: {
      fields: [
        { label: 'Case type', kind: 'text' },
        { label: 'Other party', kind: 'text' },
        { label: 'Children involved', kind: 'text' },
        { label: 'Court', kind: 'text' },
      ],
      dates: ['First hearing', 'FDR'],
      documents: ['Divorce application – contested', 'Acknowledgement of service', 'Form E', 'Statement of issues'],
      workflow: [
        { stage: 'Application', items: ['Divorce application drafted', 'Issued at court', 'Served on the respondent'] },
        { stage: 'Response', items: ['Acknowledgement of service filed', 'Answer received'] },
        { stage: 'Financial remedy', items: ['Form E exchanged', 'Questionnaire replies', 'FDR hearing'] },
        { stage: 'Order', items: ['Final order applied for', 'Financial remedy order sealed'] },
      ],
      parties: { client: 'Applicant', other: 'Respondent', solicitor: 'Respondent’s solicitor', court: 'Family court' },
    },
  },
  {
    test: (_area, type) => /divorce/i.test(type) && /finance/i.test(type),
    template: {
      fields: [
        { label: 'Case type', kind: 'text' },
        { label: 'Other party', kind: 'text' },
        { label: 'Children involved', kind: 'text' },
        { label: 'Court', kind: 'text' },
      ],
      dates: ['Form E', 'FDR'],
      documents: ['Form A', 'Form E', 'Questionnaire', 'Client care letter'],
      workflow: [
        { stage: 'Application', items: ['Form A issued', 'Legal aid or funding confirmed'] },
        { stage: 'Disclosure', items: ['Form E drafted', 'Form E exchanged', 'Questionnaire reviewed'] },
        { stage: 'Hearing', items: ['FDA attended', 'FDR attended', 'Order received'] },
      ],
      parties: { client: 'Applicant', other: 'Respondent', solicitor: 'Respondent’s solicitor', court: 'Family court' },
    },
  },
  {
    test: (_area, type) => /child|children/i.test(type),
    template: {
      fields: [
        { label: 'Case type', kind: 'text' },
        { label: 'Other party', kind: 'text' },
        { label: 'Children involved', kind: 'text' },
        { label: 'Court', kind: 'text' },
      ],
      dates: ['FHDRA', 'Final hearing'],
      documents: ['C100', 'MIAM certificate', 'Safeguarding letter', 'Position statement'],
      workflow: [
        { stage: 'Application', items: ['MIAM attended', 'C100 issued', 'Cafcass safeguarding'] },
        { stage: 'Hearings', items: ['FHDRA attended', 'DRA attended', 'Final hearing'] },
        { stage: 'Order', items: ['Child arrangements order sealed', 'Client advised of the order'] },
      ],
      parties: { client: 'Applicant', other: 'Respondent', solicitor: 'Respondent’s solicitor', court: 'Family court' },
    },
  },
  {
    test: (_area, type) => /injunction/i.test(type),
    template: {
      fields: [
        { label: 'Case type', kind: 'text' },
        { label: 'Other party', kind: 'text' },
        { label: 'Children involved', kind: 'text' },
        { label: 'Court', kind: 'text' },
      ],
      dates: ['Without notice hearing', 'Return date'],
      documents: ['FL401', 'Witness statement', 'Without notice note'],
      workflow: [
        { stage: 'Application', items: ['FL401 drafted', 'Without notice hearing', 'Order served'] },
        { stage: 'Return date', items: ['Statement of service', 'Return hearing attended', 'Order continued or discharged'] },
      ],
      parties: { client: 'Applicant', other: 'Respondent', solicitor: 'Respondent’s solicitor', court: 'Family court' },
    },
  },
  {
    test: (area, type) => area === 'Family Law' || /divorce/i.test(type),
    template: {
      fields: [
        { label: 'Case type', kind: 'text' },
        { label: 'Other party', kind: 'text' },
        { label: 'Children involved', kind: 'text' },
        { label: 'Court', kind: 'text' },
      ],
      dates: ['First hearing', 'Final hearing'],
      documents: ['Divorce application', 'Acknowledgement of service', 'Statement of arrangements', 'Client care letter'],
      workflow: [
        { stage: 'Application', items: ['Divorce application drafted', 'Issued at court', 'Served on the respondent'] },
        { stage: 'Response', items: ['Acknowledgement of service filed', 'Application for a final order'] },
        { stage: 'Order', items: ['Conditional order', 'Final order'] },
      ],
      parties: { client: 'Applicant', other: 'Respondent', solicitor: 'Respondent’s solicitor', court: 'Family court' },
    },
  },
  {
    test: (_area, type) => /police/i.test(type),
    template: {
      fields: [
        { label: 'Offence', kind: 'text' },
        { label: 'Police station', kind: 'text' },
        { label: 'Court', kind: 'text' },
        { label: 'Legal aid reference', kind: 'text' },
      ],
      dates: ['Attendance', 'Hearing'],
      documents: ['Legal aid application', 'Police station attendance note', 'Advice note'],
      workflow: [
        { stage: 'Funding', items: ['Representation order checked', 'Conflict check cleared'] },
        { stage: 'Attendance', items: ['Client contacted', 'Station attendance', 'Advice given'] },
        { stage: 'Outcome', items: ['Charge or release recorded', 'Follow-up hearing diarised'] },
      ],
      parties: { client: 'Client', other: 'Officer in the case', solicitor: 'Duty solicitor', court: 'Police station' },
    },
  },
  {
    test: (area, type) => area === 'Criminal Law' || /crown|magistrates|criminal|crime|appeal/i.test(type),
    template: {
      fields: [
        { label: 'Offence', kind: 'text' },
        { label: 'Police station', kind: 'text' },
        { label: 'Court', kind: 'text' },
        { label: 'Legal aid reference', kind: 'text' },
      ],
      dates: ['Hearing', 'Trial'],
      documents: ['Legal aid application', 'Attendance note', 'Case summary', 'Brief to counsel'],
      workflow: [
        { stage: 'Funding', items: ['Representation order', 'Conflict check cleared', 'Client care sent'] },
        { stage: 'Preparation', items: ['Charge or indictment reviewed', 'Disclosure schedule', 'Conference with client'] },
        { stage: 'Hearings', items: ['First hearing attended', 'Trial listed', 'Outcome recorded'] },
      ],
      parties: { client: 'Defendant', other: 'Crown', solicitor: 'Prosecution', court: 'Court' },
    },
  },
  {
    test: (_area, type) => /sale/i.test(type),
    template: {
      fields: [
        { label: 'Property', kind: 'text' },
        { label: 'Price', kind: 'text' },
        tenure,
        side,
      ],
      dates: ['Exchange', 'Completion'],
      documents: ['Client care and terms of business', 'Protocol forms TA6 and TA10', 'Sale contract', 'Completion statement'],
      workflow: conveyancingWorkflow,
      parties: { client: 'Seller', other: 'Buyer', solicitor: 'Buyer’s solicitor', court: 'HM Land Registry' },
    },
  },
  {
    test: (area) => area === 'Conveyancing',
    template: {
      fields: [
        { label: 'Property', kind: 'text' },
        { label: 'Price', kind: 'text' },
        tenure,
        side,
      ],
      dates: ['Exchange', 'Completion'],
      documents: ['Client care and terms of business', 'Protocol forms TA6 and TA7', 'Purchase contract', 'Report on title'],
      workflow: conveyancingWorkflow,
      parties: { client: 'Buyer', other: 'Seller', solicitor: 'Seller’s solicitor', court: 'HM Land Registry' },
    },
  },
  {
    test: (area) => area === 'Litigation',
    template: {
      fields: [
        { label: 'Cause of action', kind: 'text' },
        { label: 'Claim value', kind: 'text' },
        { label: 'Claim number', kind: 'text' },
        { label: 'Court', kind: 'text' },
      ],
      dates: ['Defence due', 'Trial'],
      documents: ['Client care letter', 'Letter before claim', 'Particulars of claim', 'Precedent H'],
      workflow: [
        { stage: 'Onboarding', items: ['Funding confirmed', 'Limitation checked', 'Letter before claim'] },
        { stage: 'Pleadings', items: ['Claim issued', 'Particulars filed', 'Defence reviewed'] },
        { stage: 'Evidence', items: ['Disclosure list', 'Witness statements', 'Expert instructed'] },
        { stage: 'Hearing', items: ['Bundle agreed', 'Hearing attended', 'Judgment recorded'] },
      ],
      parties: { client: 'Claimant', other: 'Defendant', solicitor: 'Defendant’s solicitor', court: 'Court' },
    },
  },
  {
    test: (area) => area === 'Corporate',
    template: {
      fields: [
        { label: 'Counterparty', kind: 'text' },
        { label: 'Transaction', kind: 'text' },
        { label: 'Consideration', kind: 'text' },
      ],
      dates: ['Exchange', 'Completion'],
      documents: ['Engagement letter', 'Heads of terms', 'Disclosure letter'],
      workflow: [
        { stage: 'Onboarding', items: ['Engagement letter', 'KYC completed', 'Heads of terms'] },
        { stage: 'Drafting', items: ['First draft circulated', 'Comments received', 'Engrossment'] },
        { stage: 'Completion', items: ['Signing', 'Funds transferred', 'Filings made'] },
      ],
      parties: { client: 'Client', other: 'Counterparty', solicitor: 'Other side solicitor', court: 'Companies House' },
    },
  },
]

const probate: Template = {
  fields: [
    { label: 'Deceased', kind: 'text' },
    { label: 'Date of death', kind: 'text' },
    { label: 'Estate value', kind: 'text' },
    { label: 'Grant', kind: 'select', options: ['Probate', 'Letters of administration', 'Will drafting'] },
  ],
  dates: ['IHT400', 'Grant'],
  documents: ['Client care letter', 'Probate checklist', 'IHT400', 'Estate account'],
  workflow: [
    { stage: 'Onboarding', items: ['Will located', 'Estate assets listed', 'IHT account opened'] },
    { stage: 'Application', items: ['PA1P drafted', 'IHT400 filed', 'Grant issued'] },
    { stage: 'Administration', items: ['Liabilities paid', 'Estate accounts', 'Assents completed'] },
  ],
  parties: { client: 'Executor', other: 'Beneficiary', solicitor: 'Other side solicitor', court: 'Probate registry' },
}

const aliases: Record<string, string[]> = {
  Court: ['Forum'],
  'Children involved': ['Children'],
  Property: ['Premises'],
  'Other party': [],
}

export function resolveTemplate(area: LegalMatter['practiceArea'], matterType: string): Template {
  return templates.find(entry => entry.test(area, matterType))?.template ?? probate
}

export function workflowOf(matter: Pick<LegalMatter, 'practiceArea' | 'matterType'>) {
  return resolveTemplate(matter.practiceArea, matter.matterType).workflow
}

export function fieldSpecs(area: LegalMatter['practiceArea'], matterType: string) {
  return resolveTemplate(area, matterType).fields
}

export function templateDocuments(area: LegalMatter['practiceArea'], matterType: string) {
  return resolveTemplate(area, matterType).documents
}

export function partyRoles(area: LegalMatter['practiceArea'], matterType: string) {
  return resolveTemplate(area, matterType).parties
}

export function templatesFor(area: LegalMatter['practiceArea'], matterType: string) {
  return templateDocuments(area, matterType)
}

export function matterFields(matter: LegalMatter): MatterInfo[] {
  const spec = resolveTemplate(matter.practiceArea, matter.matterType).fields
  const stored = new Map(matter.info.map(row => [row.label, row.value]))
  const used = new Set<string>()
  const templated = spec.map(field => {
    const alias = (aliases[field.label] ?? []).find(label => stored.has(label))
    const value = stored.get(field.label) ?? (alias ? stored.get(alias) : undefined) ?? (field.label === 'Case type' ? matter.matterType : '')
    used.add(field.label)
    if (alias) used.add(alias)
    return { label: field.label, value: value || '' }
  })
  const extra = matter.info.filter(row => !used.has(row.label) && row.label !== 'File review')
  return [...templated, ...extra]
}

export function matterDates(matter: LegalMatter): CriticalDate[] {
  const labels = new Set(matter.criticalDates.map(item => item.label))
  const missing = resolveTemplate(matter.practiceArea, matter.matterType).dates
    .filter(label => !labels.has(label))
    .map(label => ({
      id: `tmpl-${label}`,
      label,
      date: '',
      owner: matter.responsible,
      reminder: '2 days before',
    }))
  return [...matter.criticalDates, ...missing]
}

export function openingTasksFor(area: LegalMatter['practiceArea'], funding: FundingType) {
  const tasks = ['Client ID verification', 'Conflict check', 'Engagement letter', 'Funding confirmation']
  if (area === 'Conveyancing' || area === 'Corporate' || area === 'Probate' || funding === 'Private') tasks.splice(3, 0, 'AML checks')
  return tasks
}
