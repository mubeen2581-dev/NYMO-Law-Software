import type { AreaOfLaw, FeeRule } from './types'

export const RULES_VERSION =
  'SaBC User Guide v1.7 (September 2026); Guidance for Reporting Legal Help and Mediation Work on SaBC v8.0 (26 October 2026); Guidance for Reporting Crime Lower Work (October 2026)'

const CIVIL = 'Guidance for Reporting Legal Help and Mediation Work on SaBC v8.0'
const CRIME = 'Guidance for Reporting Crime Lower Work (October 2026)'

const familyLevel1 = ['FC', 'FT', 'FU', 'FV', 'FW', 'FX', 'FY', 'FZ']

/**
 * Configurable extract of published SaBC fee codes.
 * Prices are the fixed fees printed in the civil and mediation guidance.
 * Crime lower standard fees are left unpriced: SaBC prices those from the fee code.
 * Add rows from the LAA "New fee codes with mapping" spreadsheet when it is updated.
 */
export const FEE_RULES: FeeRule[] = [
  {
    code: 'FVP010',
    area: 'Civil',
    category: 'Family',
    description: 'Legal Help fixed fee – private children or finance',
    stageField: 'CASE_STAGE_LEVEL',
    stageValue: 'FPL01',
    matterTypes1: ['FAMD', 'FAME', 'FAMF', 'FAMG', 'FAMH', 'FAMI', 'FAMJ', 'FAMK', 'FAML', 'FAMM', 'FAMN', 'FAMO', 'FAMP', 'FAMQ', 'FAMR', 'FAMS', 'FAMV', 'FAMZ', 'FAM3', 'FAM2'],
    outcomes: ['FA', 'FB', 'FC', 'FD', 'FJ', ...familyLevel1],
    fees: [{ effectiveFrom: '2013-04-01', london: 86, nonLondon: 86, escapeLondon: null, escapeNonLondon: null }],
    source: CIVIL,
  },
  {
    code: 'FVP011',
    area: 'Civil',
    category: 'Family',
    description: 'Legal Help fixed fee – private domestic abuse',
    stageField: 'CASE_STAGE_LEVEL',
    stageValue: 'FPL01',
    matterTypes1: ['FAMC'],
    outcomes: familyLevel1,
    fees: [{ effectiveFrom: '2013-04-01', london: 86, nonLondon: 86, escapeLondon: 258, escapeNonLondon: 258 }],
    source: CIVIL,
  },
  {
    code: 'FVP100',
    area: 'Civil',
    category: 'Family',
    description: 'Legal Help fixed fee – divorce petitioner only',
    stageField: 'CASE_STAGE_LEVEL',
    stageValue: 'FPL10',
    matterTypes1: ['FAMA', 'FAMB'],
    outcomes: ['FA', 'FB', 'FC', 'FT', 'FU', 'FV', 'FZ'],
    fees: [{ effectiveFrom: '2013-04-01', london: 146, nonLondon: 146, escapeLondon: 438, escapeNonLondon: 438 }],
    source: CIVIL,
  },
  {
    code: 'FPB010',
    area: 'Civil',
    category: 'Family',
    description: 'Public law family Legal Help fixed fee',
    stageField: 'CASE_STAGE_LEVEL',
    stageValue: 'FPC01',
    matterTypes1: ['FAMW', 'FAMX'],
    outcomes: familyLevel1,
    fees: [{ effectiveFrom: '2013-04-01', london: 132, nonLondon: 132, escapeLondon: 396, escapeNonLondon: 396 }],
    source: CIVIL,
  },
  {
    code: 'HOUS',
    area: 'Civil',
    category: 'Housing',
    description: 'Housing Legal Help fixed fee',
    fees: [
      { effectiveFrom: '2013-04-01', effectiveTo: '2025-12-21', london: 157, nonLondon: 157, escapeLondon: 471, escapeNonLondon: 471 },
      { effectiveFrom: '2025-12-22', london: 223, nonLondon: 223, escapeLondon: 669, escapeNonLondon: 669 },
    ],
    source: CIVIL,
  },
  {
    code: 'DEBT',
    area: 'Civil',
    category: 'Debt',
    description: 'Debt Legal Help fixed fee',
    fees: [
      { effectiveFrom: '2013-04-01', effectiveTo: '2025-12-21', london: 180, nonLondon: 180, escapeLondon: 540, escapeNonLondon: 540 },
      { effectiveFrom: '2025-12-22', london: 256, nonLondon: 256, escapeLondon: 768, escapeNonLondon: 768 },
    ],
    source: CIVIL,
  },
  {
    code: 'ELA',
    area: 'Civil',
    category: 'Housing',
    description: 'HLPAS stage one early legal advice',
    fees: [
      { effectiveFrom: '2024-09-01', effectiveTo: '2025-12-21', london: 157, nonLondon: 157, escapeLondon: 471, escapeNonLondon: 471 },
      { effectiveFrom: '2025-12-22', london: 223, nonLondon: 223, escapeLondon: 669, escapeNonLondon: 669 },
    ],
    source: CIVIL,
  },
  {
    code: 'MHL01',
    area: 'Civil',
    category: 'Mental Health',
    description: 'Non-Mental Health Tribunal fee',
    stageField: 'CASE_STAGE_LEVEL',
    stageValue: 'MHL01',
    fees: [{ effectiveFrom: '2013-04-01', london: 253, nonLondon: 253, escapeLondon: 759, escapeNonLondon: 759 }],
    source: CIVIL,
  },
  {
    code: 'MHLDIS',
    area: 'Civil',
    category: 'Mental Health',
    description: 'Mental Health interim disbursement claim',
    outcomes: ['--'],
    source: CIVIL,
  },
  {
    code: 'IAXC',
    area: 'Civil',
    category: 'Immigration',
    description: 'Immigration fee code used with matter type IAXC',
    matterTypes1: ['IAXC'],
    source: CIVIL,
  },
  {
    code: 'IMXC',
    area: 'Civil',
    category: 'Immigration',
    description: 'Asylum fee code used with matter type IMXC',
    matterTypes1: ['IMXC'],
    source: CIVIL,
  },
  {
    code: 'INVA',
    area: 'Crime',
    category: 'Investigations',
    description: 'Advice and assistance (not at the police station)',
    stageField: 'matterType',
    stageValue: 'INVA',
    source: CRIME,
  },
  {
    code: 'INVB1',
    area: 'Crime',
    category: 'Investigations',
    description: 'Police station telephone advice only (London)',
    stageField: 'matterType',
    stageValue: 'INVB',
    source: CRIME,
  },
  {
    code: 'INVB2',
    area: 'Crime',
    category: 'Investigations',
    description: 'Police station telephone advice only (outside London)',
    stageField: 'matterType',
    stageValue: 'INVB',
    source: CRIME,
  },
  {
    code: 'INVC',
    area: 'Crime',
    category: 'Investigations',
    description: 'Police station attendance. SaBC pays the scheme fixed fee for the police station.',
    stageField: 'matterType',
    stageValue: 'INVC',
    source: CRIME,
  },
  {
    code: 'PROE1',
    area: 'Crime',
    category: 'Magistrates’ court',
    description: 'Category 1A lower standard fee – undesignated area',
    stageField: 'matterType',
    stageValue: 'PROE',
    standardFeeCategory: '1EW',
    source: CRIME,
  },
  {
    code: 'PROE2',
    area: 'Crime',
    category: 'Magistrates’ court',
    description: 'Category 1B lower standard fee – undesignated area',
    stageField: 'matterType',
    stageValue: 'PROE',
    standardFeeCategory: '1SO',
    source: CRIME,
  },
  {
    code: 'PROE3',
    area: 'Crime',
    category: 'Magistrates’ court',
    description: 'Category 2 lower standard fee – undesignated area',
    stageField: 'matterType',
    stageValue: 'PROE',
    standardFeeCategory: '2',
    source: CRIME,
  },
  {
    code: 'PROF1',
    area: 'Crime',
    category: 'Magistrates’ court',
    description: 'Category 1A higher standard fee – undesignated area',
    stageField: 'matterType',
    stageValue: 'PROF',
    standardFeeCategory: '1EW',
    source: CRIME,
  },
  {
    code: 'PROK1',
    area: 'Crime',
    category: 'Magistrates’ court',
    description: 'Category 1A lower standard fee – designated area',
    stageField: 'matterType',
    stageValue: 'PROK',
    standardFeeCategory: '1EW',
    source: CRIME,
  },
  {
    code: 'PROD',
    area: 'Crime',
    category: 'Proceedings',
    description: 'Court duty solicitor',
    stageField: 'matterType',
    stageValue: 'PROD',
    source: CRIME,
  },
  {
    code: 'PROH1',
    area: 'Crime',
    category: 'Proceedings',
    description: 'Prescribed proceedings in the Crown Court – appeal from the magistrates’ court',
    stageField: 'matterType',
    stageValue: 'PROH',
    repOrderOnOrAfter: '2025-12-22',
    source: CRIME,
  },
  {
    code: 'PRIA',
    area: 'Crime',
    category: 'Prison law',
    description: 'Free standing advice and assistance',
    stageField: 'matterType',
    stageValue: 'PRIA',
    source: CRIME,
  },
  {
    code: 'PRIB1',
    area: 'Crime',
    category: 'Prison law',
    description: 'Disciplinary cases – advocacy assistance – lower standard fee',
    stageField: 'matterType',
    stageValue: 'PRIB',
    source: CRIME,
  },
  {
    code: 'ASSA',
    area: 'Mediation',
    category: 'Assessment',
    description: 'Assessment meeting (alone)',
    stageField: 'matterType',
    stageValue: 'ASSA',
    mediation: { single: 87, multi: null },
    source: CIVIL,
  },
  {
    code: 'ASSS',
    area: 'Mediation',
    category: 'Assessment',
    description: 'Assessment meeting (separate)',
    stageField: 'matterType',
    stageValue: 'ASSS',
    mediation: { single: 87, multi: null },
    source: CIVIL,
  },
  {
    code: 'ASST',
    area: 'Mediation',
    category: 'Assessment',
    description: 'Assessment meeting (together)',
    stageField: 'matterType',
    stageValue: 'ASST',
    client2Required: true,
    mediation: { single: 130, multi: null },
    source: CIVIL,
  },
  {
    code: 'MDCS2S',
    area: 'Mediation',
    category: 'Child only',
    description: 'Child only sole – 2 parties eligible, agreement',
    stageField: 'matterType',
    stageValue: 'MDCS',
    outcomes: ['S'],
    client2Required: true,
    mediation: { single: 294, multi: 588 },
    source: CIVIL,
  },
  {
    code: 'MDCS1S',
    area: 'Mediation',
    category: 'Child only',
    description: 'Child only sole – 1 party eligible, agreement',
    stageField: 'matterType',
    stageValue: 'MDCS',
    outcomes: ['S'],
    mediation: { single: 231, multi: 378 },
    source: CIVIL,
  },
  {
    code: 'MDAS2B',
    area: 'Mediation',
    category: 'All issues',
    description: 'All issues sole – 2 parties eligible, no agreement',
    stageField: 'matterType',
    stageValue: 'MDAS',
    outcomes: ['A', 'B'],
    client2Required: true,
    mediation: { single: 168, multi: 756 },
    source: CIVIL,
  },
]

export function feeRule(code: string) {
  return FEE_RULES.find(rule => rule.code === code)
}

export function feesForArea(area: AreaOfLaw) {
  return FEE_RULES.filter(rule => rule.area === area)
}

export function bandFor(rule: FeeRule, caseStart: string, london: boolean) {
  if (!rule.fees || !caseStart) return null
  const match = [...rule.fees].reverse().find(band => {
    if (caseStart < band.effectiveFrom) return false
    if (band.effectiveTo && caseStart > band.effectiveTo) return false
    return true
  })
  if (!match) return null
  return {
    fee: london ? match.london : match.nonLondon,
    escape: london ? match.escapeLondon : match.escapeNonLondon,
  }
}

export interface SuggestInput {
  area: AreaOfLaw
  category?: string
  matterType1?: string
  stage?: string
  designated?: boolean
  standardCategory?: '1A' | '1B' | '2'
  higherFee?: boolean
  policeStation?: boolean
  mediationWork?: string
  parties?: 1 | 2
  agreed?: boolean
}

export function suggestFee(input: SuggestInput): FeeRule | null {
  if (input.area === 'Crime') {
    if (input.policeStation) return feeRule('INVC') || null
    if (input.designated) return feeRule('PROK1') || null
    if (input.higherFee) return feeRule('PROF1') || null
    if (input.standardCategory === '1B') return feeRule('PROE2') || null
    if (input.standardCategory === '2') return feeRule('PROE3') || null
    return feeRule('PROE1') || null
  }
  if (input.area === 'Mediation') {
    if (input.mediationWork === 'child' && input.agreed && input.parties === 2) return feeRule('MDCS2S') || null
    if (input.mediationWork === 'child' && input.agreed) return feeRule('MDCS1S') || null
    if (input.mediationWork === 'alone') return feeRule('ASSA') || null
    return feeRule('ASST') || null
  }
  const category = (input.category || '').toLowerCase()
  if (category.includes('debt')) return feeRule('DEBT') || null
  if (category.includes('mental')) return feeRule('MHL01') || null
  if (category.includes('immig') || category.includes('asylum')) return feeRule(category.includes('asylum') ? 'IMXC' : 'IAXC') || null
  if (category.includes('hous')) return feeRule('HOUS') || null
  if (category.includes('domestic')) return feeRule('FVP011') || null
  if (input.matterType1 === 'FAMA' || input.matterType1 === 'FAMB') return feeRule('FVP100') || null
  if (category.includes('family') || input.matterType1?.startsWith('FAM')) return feeRule('FVP010') || null
  return feeRule('HOUS') || null
}
