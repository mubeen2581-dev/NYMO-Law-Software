import { mockLegalAidCases } from '@/lib/mockData'

export type DashRange = 'This Month' | 'Last Quarter' | 'Financial Year to Date'
export type DashStaff = 'All Staff' | 'Sarah Johnson' | 'Andrew Johnson' | 'Sam Gibbs' | 'David Chen' | 'Priya Sharma'
export type DashArea = 'All Areas' | 'Family Law' | 'Conveyancing' | 'Litigation' | 'Estates'

export const DASH_RANGES: DashRange[] = ['This Month', 'Last Quarter', 'Financial Year to Date']
export const DASH_STAFF: DashStaff[] = ['All Staff', 'Sarah Johnson', 'Andrew Johnson', 'Sam Gibbs', 'David Chen', 'Priya Sharma']
export const DASH_AREAS: DashArea[] = ['All Areas', 'Family Law', 'Conveyancing', 'Litigation', 'Estates']

export interface MonthPoint {
  month: string
  billed: number
  collected: number
  opened: number
}

export interface AgingBucket {
  label: string
  amount: number
  key: string
}

export interface AreaShare {
  area: string
  count: number
  share: number
}

export interface ActivityItem {
  id: string
  matterId: string
  matterNo: string
  description: string
  initials: string
  time: string
  kind: 'docx' | 'pdf' | 'email' | 'invoice'
}

export interface CriticalItem {
  id: string
  matterId: string
  matterNo: string
  title: string
  priority: 'Due Today' | 'Upcoming' | 'Overdue'
  kind: 'Hearing' | 'Deadline' | 'Task'
  when: string
  owner: string
  urgent: boolean
}

export interface DebtorInvoice {
  id: string
  matterId: string
  matterNo: string
  client: string
  number: string
  bucket: string
  amount: number
  owner: string
}

export interface ApprovalItem {
  id: string
  matterId: string
  matterNo: string
  title: string
  owner: string
}

export interface DashAlert {
  id: string
  tone: 'urgent' | 'warn'
  title: string
  detail: string
  href: string
}

export interface ClientAccountStatus {
  lastReconciled: string
  status: 'Reconciled' | 'In progress' | 'Discrepancy'
  discrepancy: number
  items: { id: string; label: string; amount: number }[]
}

export interface YearRow {
  label: string
  feesBilled: number
  lastYear: number
  collected: number
  collectedLast: number
}

export interface MatrixRow {
  type: string
  days: number
  accrued: number
  timeFee: number
}

export interface DashboardSnapshot {
  activeMatters: number
  opened: number
  activeTrend: number
  wip: number
  billableHours: number
  wipTrend: number
  debtors: number
  overdueCount: number
  debtorTrend: number
  trust: number
  trustLedgers: number
  trustTrend: number
  billableRatio: number
  months: MonthPoint[]
  wipAging: AgingBucket[]
  debtorAging: AgingBucket[]
  areas: AreaShare[]
  activity: ActivityItem[]
  dates: CriticalItem[]
  invoices: DebtorInvoice[]
  yearRows: YearRow[]
  matrix: MatrixRow[]
}

const STAFF_W: Record<DashStaff, number> = {
  'All Staff': 1,
  'Sarah Johnson': 0.28,
  'Andrew Johnson': 0.24,
  'Sam Gibbs': 0.16,
  'David Chen': 0.18,
  'Priya Sharma': 0.14,
}

const AREA_W: Record<DashArea, number> = {
  'All Areas': 1,
  'Conveyancing': 0.36,
  'Family Law': 0.22,
  'Litigation': 0.2,
  'Estates': 0.14,
}

const RANGE_W: Record<DashRange, number> = {
  'This Month': 0.22,
  'Last Quarter': 0.48,
  'Financial Year to Date': 1,
}

const OPENED: Record<DashRange, number> = {
  'This Month': 12,
  'Last Quarter': 28,
  'Financial Year to Date': 64,
}

const HOURS: Record<DashRange, number> = {
  'This Month': 186,
  'Last Quarter': 540,
  'Financial Year to Date': 1248,
}

const BASE_MONTHS: MonthPoint[] = [
  { month: 'Jun', billed: 42380, collected: 36120, opened: 9 },
  { month: 'Jul', billed: 38940, collected: 40210, opened: 11 },
  { month: 'Aug', billed: 45110, collected: 33840, opened: 8 },
  { month: 'Sep', billed: 51260, collected: 47600, opened: 14 },
  { month: 'Oct', billed: 46890, collected: 44150, opened: 10 },
  { month: 'Nov', billed: 53640, collected: 48920, opened: 12 },
]

const BASE_AREAS = [
  { area: 'Conveyancing', count: 54 },
  { area: 'Family Law', count: 33 },
  { area: 'Commercial', count: 22 },
  { area: 'Litigation', count: 24 },
  { area: 'Wills & Estates', count: 15 },
]

const ACTIVITY: ActivityItem[] = [
  { id: 'a1', matterId: 'm1', matterNo: 'AJ/060/24', description: 'Draft contract uploaded', initials: 'AJ', time: 'Today 09:14', kind: 'docx' },
  { id: 'a2', matterId: 'm2', matterNo: 'SJ/014/26', description: 'Invoice #24102 sent', initials: 'SJ', time: 'Today 08:41', kind: 'invoice' },
  { id: 'a3', matterId: 'm4', matterNo: 'PS/203/26', description: 'Tenant mark-up received', initials: 'PS', time: 'Yesterday 16:22', kind: 'email' },
  { id: 'a4', matterId: 'm6', matterNo: '150018', description: 'Particulars of claim filed', initials: 'SJ', time: 'Yesterday 11:05', kind: 'pdf' },
  { id: 'a5', matterId: 'm3', matterNo: 'DC/088/25', description: 'Probate application drafted', initials: 'DC', time: 'Mon 15:48', kind: 'docx' },
  { id: 'a6', matterId: 'm8', matterNo: '150024', description: 'Surveyor instructed', initials: 'SG', time: 'Mon 10:12', kind: 'email' },
  { id: 'a7', matterId: 'm5', matterNo: '150017', description: 'Form E chase sent', initials: 'DC', time: 'Fri 17:03', kind: 'email' },
]

const DATES: CriticalItem[] = [
  { id: 'c1', matterId: 'm6', matterNo: '150018', title: 'CMC — Johnston v Helix', priority: 'Upcoming', kind: 'Hearing', when: '4 Dec 2026', owner: 'Sarah Johnson', urgent: true },
  { id: 'c2', matterId: 'm2', matterNo: 'SJ/014/26', title: 'Draft contract due — Smith v Jones', priority: 'Upcoming', kind: 'Deadline', when: '4 Dec 2026', owner: 'Sarah Johnson', urgent: true },
  { id: 'c3', matterId: 'm6', matterNo: '150018', title: 'Chase counsel on particulars', priority: 'Overdue', kind: 'Task', when: '28 Nov 2026', owner: 'Sarah Johnson', urgent: true },
  { id: 'c4', matterId: 'm2', matterNo: 'SJ/014/26', title: 'Exchange target — 14 Maple Street', priority: 'Upcoming', kind: 'Deadline', when: '18 Dec 2026', owner: 'Sarah Johnson', urgent: false },
  { id: 'c5', matterId: 'm1', matterNo: 'AJ/060/24', title: 'Exchange — 78 Langham Road', priority: 'Upcoming', kind: 'Hearing', when: '12 Dec 2026', owner: 'Andrew Johnson', urgent: false },
  { id: 'c6', matterId: 'm3', matterNo: 'DC/088/25', title: 'IHT400 filing — Estate of Robert Vance', priority: 'Overdue', kind: 'Deadline', when: '20 Nov 2026', owner: 'David Chen', urgent: true },
  { id: 'c7', matterId: 'm5', matterNo: '150017', title: 'FDA hearing — Penfold', priority: 'Upcoming', kind: 'Hearing', when: '9 Dec 2026', owner: 'David Chen', urgent: true },
  { id: 'c8', matterId: 'm4', matterNo: 'PS/203/26', title: 'Lease engrossment — Apex Holdings', priority: 'Due Today', kind: 'Task', when: '2 Dec 2026', owner: 'Priya Sharma', urgent: true },
  { id: 'c9', matterId: 'm8', matterNo: '150024', title: 'Survey — 9 Orchard Close', priority: 'Upcoming', kind: 'Deadline', when: '8 Dec 2026', owner: 'Sam Gibbs', urgent: true },
]

export const APPROVALS: ApprovalItem[] = [
  { id: 'ap1', matterId: 'm2', matterNo: 'SJ/014/26', title: 'Draft contract awaiting approval — Smith v Jones', owner: 'Sarah Johnson' },
]

export const CLIENT_ACCOUNT: ClientAccountStatus = {
  lastReconciled: '31 Oct 2026',
  status: 'Discrepancy',
  discrepancy: 125,
  items: [
    { id: 'ca1', label: 'Unallocated client receipt', amount: 125 },
  ],
}

const INVOICES: DebtorInvoice[] = [
  { id: 'd1', matterId: 'm2', matterNo: 'SJ/014/26', client: 'Helen Smith', number: 'INV-24102', bucket: 'Current', amount: 900, owner: 'Sarah Johnson' },
  { id: 'd2', matterId: 'm1', matterNo: 'AJ/060/24', client: 'Luca Austin', number: 'INV-24118', bucket: '30 Days', amount: 486, owner: 'Andrew Johnson' },
  { id: 'd3', matterId: 'm5', matterNo: '150017', client: 'Anna Penfold', number: 'INV-23990', bucket: '60 Days', amount: 2400, owner: 'David Chen' },
  { id: 'd4', matterId: 'm6', matterNo: '150018', client: 'Johnston Components Ltd', number: 'INV-24122', bucket: '90+ Days Overdue', amount: 6200, owner: 'Sarah Johnson' },
  { id: 'd5', matterId: 'm5', matterNo: '150017', client: 'Anna Penfold', number: 'INV-23810', bucket: '90+ Days Overdue', amount: 1800, owner: 'David Chen' },
  { id: 'd6', matterId: 'm8', matterNo: '150024', client: 'Nina Parks', number: 'INV-24155', bucket: 'Current', amount: 350, owner: 'Sam Gibbs' },
]

export function scopeOf(staff: DashStaff): string | null {
  return staff === 'All Staff' ? null : staff
}

export function getAlerts(staff: DashStaff): DashAlert[] {
  const owner = scopeOf(staff)
  const alerts: DashAlert[] = []
  const fee = owner ? `&fee=${encodeURIComponent(owner)}` : ''
  INVOICES.filter(inv => inv.bucket.startsWith('90') && (!owner || inv.owner === owner)).forEach(inv => {
    alerts.push({
      id: `inv-${inv.id}`,
      tone: 'urgent',
      title: 'Overdue invoice',
      detail: `${inv.number} · ${inv.client} · ${inv.matterNo}`,
      href: '/billing?status=overdue',
    })
  })
  DATES.filter(item => item.priority === 'Overdue' && (!owner || item.owner === owner)).forEach(item => {
    alerts.push({
      id: `due-${item.id}`,
      tone: 'urgent',
      title: 'Missed deadline',
      detail: `${item.matterNo} · ${item.title}`,
      href: `/calendar?focus=overdue${fee}`,
    })
  })
  APPROVALS.filter(item => !owner || item.owner === owner).forEach(item => {
    alerts.push({
      id: item.id,
      tone: 'warn',
      title: 'Outstanding approval',
      detail: `${item.matterNo} · ${item.title}`,
      href: `/cases?approval=1${fee}`,
    })
  })
  mockLegalAidCases.filter(claim => claim.claimStatus === 'Rejected' && (!owner || claim.solicitor === owner)).forEach(claim => {
    alerts.push({
      id: `la-${claim.id}`,
      tone: 'urgent',
      title: 'Legal aid claim rejected',
      detail: `${claim.caseRef} · ${claim.client}`,
      href: `/legal-aid?status=rejected${fee}`,
    })
  })
  return alerts
}

export function legalAidSummary(staff: DashStaff) {
  const owner = scopeOf(staff)
  const rows = mockLegalAidCases.filter(claim => !owner || claim.solicitor === owner)
  return {
    awaiting: rows.filter(claim => claim.claimStatus === 'Pending' || claim.claimStatus === 'Draft').length,
    submitted: rows.filter(claim => claim.claimStatus === 'Submitted').length,
    rejected: rows.filter(claim => claim.claimStatus === 'Rejected').length,
    outstanding: rows.reduce((sum, claim) => sum + (claim.paymentOutstanding || 0), 0),
  }
}

function money(n: number) {
  return Math.round(n)
}

function weight(range: DashRange, staff: DashStaff, area: DashArea) {
  return RANGE_W[range] * STAFF_W[staff] * AREA_W[area]
}

export function emptyDashboard(): DashboardSnapshot {
  return {
    activeMatters: 0,
    opened: 0,
    activeTrend: 0,
    wip: 0,
    billableHours: 0,
    wipTrend: 0,
    debtors: 0,
    overdueCount: 0,
    debtorTrend: 0,
    trust: 0,
    trustLedgers: 0,
    trustTrend: 0,
    billableRatio: 0,
    months: BASE_MONTHS.map(month => ({ month: month.month, billed: 0, collected: 0, opened: 0 })),
    wipAging: [
      { label: '0–30 Days', key: '0', amount: 0 },
      { label: '31–60 Days', key: '31', amount: 0 },
      { label: '61–90 Days', key: '61', amount: 0 },
      { label: '90+ Days', key: '90', amount: 0 },
    ],
    debtorAging: [
      { label: 'Current', key: 'Current', amount: 0 },
      { label: '30 Days', key: '30 Days', amount: 0 },
      { label: '60 Days', key: '60 Days', amount: 0 },
      { label: '90+ Days Overdue', key: '90+ Days Overdue', amount: 0 },
    ],
    areas: [],
    activity: [],
    dates: [],
    invoices: [],
    yearRows: [],
    matrix: [],
  }
}

export function getDashboard(range: DashRange, staff: DashStaff, area: DashArea): DashboardSnapshot {
  const w = weight(range, staff, area)
  const head = STAFF_W[staff] * AREA_W[area]
  const wip = money(84250 * w)
  const debtors = money(62410 * w)
  const trust = money(315900 * head)
  const activeMatters = Math.max(1, Math.round(148 * head))
  const opened = Math.max(1, Math.round(OPENED[range] * head))
  const hours = Math.max(1, Math.round(HOURS[range] * head))
  const billableRatio = area === 'Litigation' ? 84 : area === 'Estates' ? 71 : staff === 'Sam Gibbs' ? 64 : 78

  const months = BASE_MONTHS.map(m => ({
    month: m.month,
    billed: money(m.billed * w),
    collected: money(m.collected * w),
    opened: Math.max(0, Math.round(m.opened * head * (range === 'This Month' ? 0.55 : 1))),
  }))

  const wipParts = [
    { label: '0–30 Days', key: '0', share: 0.46 },
    { label: '31–60 Days', key: '31', share: 0.28 },
    { label: '61–90 Days', key: '61', share: 0.16 },
    { label: '90+ Days', key: '90', share: 0.1 },
  ]
  const debtParts = [
    { label: 'Current', key: 'Current', share: 0.52 },
    { label: '30 Days', key: '30 Days', share: 0.22 },
    { label: '60 Days', key: '60 Days', share: 0.14 },
    { label: '90+ Days Overdue', key: '90+ Days Overdue', share: 0.12 },
  ]

  let areas = BASE_AREAS.map(a => ({ ...a, count: Math.max(0, Math.round(a.count * head)) }))
  if (area === 'Conveyancing') areas = [{ area: 'Conveyancing', count: activeMatters }]
  if (area === 'Family Law') areas = [{ area: 'Family Law', count: activeMatters }]
  if (area === 'Litigation') areas = [{ area: 'Litigation', count: activeMatters }]
  if (area === 'Estates') areas = [{ area: 'Wills & Estates', count: activeMatters }]
  const areaTotal = areas.reduce((s, a) => s + a.count, 0) || 1
  const areaShares = areas.map(a => ({ ...a, share: Math.round((a.count / areaTotal) * 100) }))

  const staffInitial: Record<string, string> = {
    'Sarah Johnson': 'SJ',
    'Andrew Johnson': 'AJ',
    'Sam Gibbs': 'SG',
    'David Chen': 'DC',
    'Priya Sharma': 'PS',
  }
  const activity = ACTIVITY.filter(item => staff === 'All Staff' || item.initials === staffInitial[staff])
  const dates = DATES.filter(item => staff === 'All Staff' || item.owner === staff)
  const invoices = INVOICES.filter(inv => staff === 'All Staff' || inv.owner === staff)

  return {
    activeMatters,
    opened,
    activeTrend: range === 'This Month' ? 8.4 : range === 'Last Quarter' ? 3.1 : 11.6,
    wip,
    billableHours: hours,
    wipTrend: range === 'This Month' ? 4.2 : -2.4,
    debtors,
    overdueCount: Math.max(1, Math.round(9 * head * RANGE_W[range])),
    debtorTrend: range === 'Financial Year to Date' ? -1.8 : 6.1,
    trust,
    trustLedgers: Math.max(1, Math.round(24 * head)),
    trustTrend: 2.2,
    billableRatio,
    months,
    wipAging: wipParts.map(p => ({ label: p.label, key: p.key, amount: money(wip * p.share) })),
    debtorAging: debtParts.map(p => ({ label: p.label, key: p.key, amount: money(debtors * p.share) })),
    areas: areaShares,
    activity,
    dates,
    invoices: invoices.map(inv => ({ ...inv, amount: money(inv.amount * head) })),
    yearRows: [
      { label: 'June', feesBilled: money(14935 * w), lastYear: money(10555 * w), collected: money(9227 * w), collectedLast: money(6100 * w) },
      { label: 'July', feesBilled: money(11287 * w), lastYear: money(3240 * w), collected: money(8018 * w), collectedLast: money(563 * w) },
      { label: 'August', feesBilled: money(6235 * w), lastYear: money(0), collected: money(1408 * w), collectedLast: 0 },
      { label: 'September', feesBilled: money(7350 * w), lastYear: money(3547 * w), collected: money(3817 * w), collectedLast: money(721 * w) },
      { label: 'October', feesBilled: money(3512 * w), lastYear: money(2810 * w), collected: money(701 * w), collectedLast: 0 },
    ],
    matrix: [
      { type: 'Conveyancing', days: 18, accrued: money(24800 * head), timeFee: money(24800 * head) },
      { type: 'Family Law', days: 42, accrued: money(18600 * head), timeFee: money(18600 * head) },
      { type: 'Litigation', days: 67, accrued: money(22100 * head), timeFee: money(22100 * head) },
      { type: 'Wills & Estates', days: 31, accrued: money(9400 * head), timeFee: money(9400 * head) },
    ],
  }
}
