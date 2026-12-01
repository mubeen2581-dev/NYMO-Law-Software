export type DocKind = 'docx' | 'pdf' | 'email' | 'folder' | 'note'
export type CorrCategory = 'Documents' | 'Emails' | 'Precedents' | 'Notes'
export type MatterStatus = 'In Progress' | 'Waiting for Draft Approval' | 'Closed' | 'Property Inspection'

export interface Party {
  id: string
  role: 'Client' | 'Other Side' | 'Other Side Solicitor' | 'Court / Registry'
  name: string
  detail: string
  email: string
  phone: string
}

export interface CriticalDate {
  id: string
  label: string
  date: string
}

export interface MatterInfo {
  label: string
  value: string
}

export interface CorrespondenceItem {
  id: string
  kind: DocKind
  category: CorrCategory
  date: string
  subject: string
  author: string
  status: string
}

export interface TimeEntry {
  id: string
  date: string
  activity: string
  description: string
  hours: number
  rate: number
  author: string
  billed: boolean
}

export interface InvoiceRow {
  id: string
  number: string
  date: string
  description: string
  amount: number
  status: 'Unpaid' | 'Paid' | 'Draft'
}

export interface TrustRow {
  id: string
  date: string
  description: string
  debit: number
  credit: number
  balance: number
}

export interface LegalMatter {
  id: string
  matterNo: string
  client: string
  description: string
  matterType: string
  practiceArea: 'Conveyancing' | 'Family Law' | 'Litigation' | 'Corporate' | 'Probate'
  status: MatterStatus
  responsible: string
  state: string
  lastActivity: string
  parties: Party[]
  criticalDates: CriticalDate[]
  info: MatterInfo[]
  correspondence: CorrespondenceItem[]
  timeEntries: TimeEntry[]
  invoices: InvoiceRow[]
  trust: TrustRow[]
  unbilledDisbursements: number
  conflict: 'Cleared' | 'Pending' | 'Conflict found'
}

export const PRACTICE_AREAS = ['Conveyancing', 'Family Law', 'Litigation', 'Corporate', 'Probate'] as const
export const MATTER_STATUSES: MatterStatus[] = ['In Progress', 'Waiting for Draft Approval', 'Closed', 'Property Inspection']
export const STAFF = ['Sarah Johnson', 'Andrew Johnson', 'Sam Gibbs', 'David Chen', 'Priya Sharma']
export const ACTIVITY_CODES = [
  { code: 'ATT', label: 'Attendance', rate: 285 },
  { code: 'DRF', label: 'Drafting', rate: 285 },
  { code: 'TEL', label: 'Telephone', rate: 220 },
  { code: 'PER', label: 'Perusal', rate: 220 },
  { code: 'COR', label: 'Correspondence', rate: 185 },
]

export function initials(name: string) {
  return name.split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase()
}

export function wipOf(m: LegalMatter) {
  return m.timeEntries.filter(t => !t.billed).reduce((s, t) => s + t.hours * t.rate, 0)
}

export function unpaidOf(m: LegalMatter) {
  return m.invoices.filter(i => i.status === 'Unpaid').reduce((s, i) => s + i.amount, 0)
}

export function trustOf(m: LegalMatter) {
  return m.trust.length ? m.trust[m.trust.length - 1].balance : 0
}

export const mockMatters: LegalMatter[] = [
  {
    id: 'm1',
    matterNo: 'AJ/060/24',
    client: 'Luca Austin',
    description: 'Purchase of 78 Langham Road, Twickenham, TW11 9HJ',
    matterType: 'Purchase – Residential',
    practiceArea: 'Conveyancing',
    status: 'In Progress',
    responsible: 'Andrew Johnson',
    state: 'England',
    lastActivity: '2026-11-28',
    conflict: 'Cleared',
    unbilledDisbursements: 420,
    parties: [
      { id: 'p1', role: 'Client', name: 'Mr Luca Austin', detail: 'Buyer', email: 'luca.austin@email.com', phone: '07700 900441' },
      { id: 'p2', role: 'Other Side', name: 'Mrs Georgina Banks', detail: 'Seller', email: 'g.banks@email.com', phone: '07700 900882' },
      { id: 'p3', role: 'Other Side Solicitor', name: 'Rode & Co Solicitors', detail: 'Seller’s solicitor', email: 'conveyancing@rodeandco.co.uk', phone: '020 7946 1180' },
      { id: 'p4', role: 'Court / Registry', name: 'HM Land Registry', detail: 'Land registry', email: 'customersupport@landregistry.gov.uk', phone: '0300 006 0411' },
    ],
    criticalDates: [
      { id: 'd1', label: 'Exchange', date: '2026-12-12' },
      { id: 'd2', label: 'Completion', date: '2026-12-19' },
    ],
    info: [
      { label: 'File review', value: 'Checks complete' },
      { label: 'Property', value: '78 Langham Road, Twickenham, TW11 9HJ' },
      { label: 'Tenure', value: 'Freehold' },
      { label: 'Price', value: '£845,000' },
    ],
    correspondence: [
      { id: 'c1', kind: 'docx', category: 'Documents', date: '2026-11-02', subject: 'To do list – Purchase of land', author: 'Andrew Johnson', status: 'Draft' },
      { id: 'c2', kind: 'email', category: 'Emails', date: '2026-11-04', subject: 'Please can you call the client to arrange a meeting', author: 'Sam Gibbs', status: 'Sent' },
      { id: 'c3', kind: 'folder', category: 'Documents', date: '2026-11-06', subject: 'ID Documentation', author: 'Sam Gibbs', status: 'Filed' },
      { id: 'c4', kind: 'pdf', category: 'Documents', date: '2026-11-18', subject: 'Completion information and undertakings (3rd edition)', author: 'Andrew Johnson', status: 'Final' },
      { id: 'c5', kind: 'docx', category: 'Precedents', date: '2026-11-20', subject: 'Transfer of whole of registered title(s)', author: 'Andrew Johnson', status: 'Precedent' },
      { id: 'c6', kind: 'pdf', category: 'Documents', date: '2026-11-22', subject: 'Signed – Client care and terms of business – purchase', author: 'Luca Austin', status: 'Signed' },
      { id: 'c7', kind: 'email', category: 'Emails', date: '2026-11-26', subject: 'New Document Signature Request from SRM Lawyers LLP', author: 'Luca Austin', status: 'Awaiting' },
      { id: 'c8', kind: 'note', category: 'Notes', date: '2026-11-28', subject: 'New Document Shared by SRM Lawyers LLP', author: 'Andrew Johnson', status: 'Note' },
    ],
    timeEntries: [
      { id: 't1', date: '2026-11-18', activity: 'Perusal', description: 'Review contract pack and title', hours: 1.2, rate: 220, author: 'Andrew Johnson', billed: false },
      { id: 't2', date: '2026-11-22', activity: 'Drafting', description: 'Report on title to buyer', hours: 1.5, rate: 285, author: 'Andrew Johnson', billed: false },
      { id: 't3', date: '2026-10-30', activity: 'Attendance', description: 'Client inception meeting', hours: 0.8, rate: 285, author: 'Sarah Johnson', billed: true },
    ],
    invoices: [
      { id: 'i1', number: 'INV-24091', date: '2026-10-31', description: 'On account – purchase', amount: 1500, status: 'Paid' },
      { id: 'i2', number: 'INV-24118', date: '2026-11-25', description: 'Searches and disbursements', amount: 486, status: 'Unpaid' },
    ],
    trust: [
      { id: 'tr1', date: '2026-11-01', description: 'Client money received', debit: 0, credit: 25000, balance: 25000 },
      { id: 'tr2', date: '2026-11-20', description: 'Search fees paid', debit: 420, credit: 0, balance: 24580 },
    ],
  },
  {
    id: 'm2',
    matterNo: 'SJ/014/26',
    client: 'Helen Smith',
    description: 'Smith v. Jones – Property Conveyancing',
    matterType: 'Sale – Residential',
    practiceArea: 'Conveyancing',
    status: 'Waiting for Draft Approval',
    responsible: 'Sarah Johnson',
    state: 'England',
    lastActivity: '2026-11-27',
    conflict: 'Cleared',
    unbilledDisbursements: 95,
    parties: [
      { id: 'p5', role: 'Client', name: 'Helen Smith', detail: 'Seller', email: 'helen.smith@email.com', phone: '07700 111203' },
      { id: 'p6', role: 'Other Side', name: 'Daniel Jones', detail: 'Buyer', email: 'd.jones@email.com', phone: '07700 111880' },
      { id: 'p7', role: 'Other Side Solicitor', name: 'Northgate Legal', detail: 'Buyer’s solicitor', email: 'property@northgate.legal', phone: '0161 496 2200' },
      { id: 'p8', role: 'Court / Registry', name: 'HM Land Registry', detail: 'Land registry', email: 'customersupport@landregistry.gov.uk', phone: '0300 006 0411' },
    ],
    criticalDates: [
      { id: 'd3', label: 'Draft contract due', date: '2026-12-04' },
      { id: 'd4', label: 'Exchange target', date: '2026-12-18' },
    ],
    info: [
      { label: 'File review', value: 'Open for more information' },
      { label: 'Property', value: '14 Maple Street, London E1 4AB' },
      { label: 'Tenure', value: 'Leasehold' },
      { label: 'Price', value: '£620,000' },
    ],
    correspondence: [
      { id: 'c9', kind: 'docx', category: 'Precedents', date: '2026-11-12', subject: 'Draft contract – sale of 14 Maple Street', author: 'Sarah Johnson', status: 'Draft' },
      { id: 'c10', kind: 'email', category: 'Emails', date: '2026-11-27', subject: 'Protocol forms requested from client', author: 'Sam Gibbs', status: 'Sent' },
      { id: 'c11', kind: 'pdf', category: 'Documents', date: '2026-11-15', subject: 'EPC and leasehold pack', author: 'Helen Smith', status: 'Filed' },
    ],
    timeEntries: [
      { id: 't4', date: '2026-11-12', activity: 'Drafting', description: 'Draft contract and property information forms', hours: 2.0, rate: 285, author: 'Sarah Johnson', billed: false },
    ],
    invoices: [
      { id: 'i3', number: 'INV-24102', date: '2026-11-15', description: 'Opening invoice', amount: 900, status: 'Unpaid' },
    ],
    trust: [
      { id: 'tr3', date: '2026-11-10', description: 'Funds on account', debit: 0, credit: 500, balance: 500 },
    ],
  },
  {
    id: 'm3',
    matterNo: 'DC/088/25',
    client: 'Estate of Robert Vance',
    description: 'Estate of Robert Vance – Probate',
    matterType: 'Estate Administration',
    practiceArea: 'Probate',
    status: 'In Progress',
    responsible: 'David Chen',
    state: 'England',
    lastActivity: '2026-11-21',
    conflict: 'Pending',
    unbilledDisbursements: 284,
    parties: [
      { id: 'p9', role: 'Client', name: 'Claire Vance', detail: 'Executor', email: 'claire.vance@email.com', phone: '07700 442190' },
      { id: 'p10', role: 'Other Side', name: 'Estate of Robert Vance', detail: 'Deceased', email: '', phone: '' },
      { id: 'p11', role: 'Other Side Solicitor', name: '—', detail: 'No other solicitor', email: '', phone: '' },
      { id: 'p12', role: 'Court / Registry', name: 'Probate Registry, Winchester', detail: 'Probate registry', email: 'winchester.pr@justice.gov.uk', phone: '0300 303 0648' },
    ],
    criticalDates: [
      { id: 'd5', label: 'IHT400 due', date: '2026-12-09' },
      { id: 'd6', label: 'Grant expected', date: '2027-01-20' },
    ],
    info: [
      { label: 'File review', value: 'Identity outstanding' },
      { label: 'Deceased', value: 'Robert Vance, died 12 Aug 2026' },
      { label: 'Will', value: 'Dated 3 Mar 2019' },
      { label: 'Gross estate', value: '£1,240,000' },
    ],
    correspondence: [
      { id: 'c12', kind: 'pdf', category: 'Documents', date: '2026-09-02', subject: 'Original will – certified copy', author: 'Claire Vance', status: 'Filed' },
      { id: 'c13', kind: 'docx', category: 'Documents', date: '2026-11-08', subject: 'PA1P probate application', author: 'David Chen', status: 'Draft' },
      { id: 'c14', kind: 'note', category: 'Notes', date: '2026-11-21', subject: 'Source of funds – still waiting on bank statements', author: 'David Chen', status: 'Note' },
    ],
    timeEntries: [
      { id: 't5', date: '2026-11-08', activity: 'Drafting', description: 'Prepare probate application and IHT schedule', hours: 3.4, rate: 285, author: 'David Chen', billed: false },
      { id: 't6', date: '2026-11-21', activity: 'Telephone', description: 'Call executor re missing statements', hours: 0.3, rate: 220, author: 'David Chen', billed: false },
    ],
    invoices: [],
    trust: [
      { id: 'tr4', date: '2026-09-20', description: 'Executor funds received', debit: 0, credit: 8000, balance: 8000 },
    ],
  },
  {
    id: 'm4',
    matterNo: 'PS/203/26',
    client: 'Apex Holdings Pty Ltd',
    description: 'Apex Holdings Pty Ltd – Commercial Lease',
    matterType: 'Commercial Lease',
    practiceArea: 'Corporate',
    status: 'In Progress',
    responsible: 'Priya Sharma',
    state: 'England',
    lastActivity: '2026-11-26',
    conflict: 'Cleared',
    unbilledDisbursements: 0,
    parties: [
      { id: 'p13', role: 'Client', name: 'Apex Holdings Pty Ltd', detail: 'Landlord', email: 'legal@apexholdings.com', phone: '020 7946 3300' },
      { id: 'p14', role: 'Other Side', name: 'Northbridge Retail Ltd', detail: 'Tenant', email: 'legal@northbridge.example', phone: '020 7946 4411' },
      { id: 'p15', role: 'Other Side Solicitor', name: 'Field & Porter LLP', detail: 'Tenant’s solicitor', email: 'realestate@fieldporter.com', phone: '020 3555 0100' },
      { id: 'p16', role: 'Court / Registry', name: 'HM Land Registry', detail: 'Land registry', email: 'customersupport@landregistry.gov.uk', phone: '0300 006 0411' },
    ],
    criticalDates: [
      { id: 'd7', label: 'Lease engrossment', date: '2026-12-08' },
      { id: 'd8', label: 'Term commencement', date: '2027-01-01' },
    ],
    info: [
      { label: 'File review', value: 'Checks complete' },
      { label: 'Premises', value: 'Unit 4, Harbour Exchange, London E14' },
      { label: 'Term', value: '10 years, 5 year break' },
      { label: 'Rent', value: '£186,000 per annum' },
    ],
    correspondence: [
      { id: 'c15', kind: 'docx', category: 'Precedents', date: '2026-11-10', subject: 'Draft lease – FRI, whole of Unit 4', author: 'Priya Sharma', status: 'Draft' },
      { id: 'c16', kind: 'email', category: 'Emails', date: '2026-11-26', subject: 'Tenant comments on alienation clause', author: 'Field & Porter LLP', status: 'Received' },
      { id: 'c17', kind: 'folder', category: 'Documents', date: '2026-11-01', subject: 'Heads of terms and title pack', author: 'Priya Sharma', status: 'Filed' },
    ],
    timeEntries: [
      { id: 't7', date: '2026-11-10', activity: 'Drafting', description: 'First draft commercial lease', hours: 4.5, rate: 320, author: 'Priya Sharma', billed: false },
      { id: 't8', date: '2026-11-26', activity: 'Perusal', description: 'Review tenant mark-up', hours: 1.1, rate: 320, author: 'Priya Sharma', billed: false },
    ],
    invoices: [
      { id: 'i4', number: 'INV-24140', date: '2026-11-01', description: 'Retainer', amount: 5000, status: 'Paid' },
    ],
    trust: [
      { id: 'tr5', date: '2026-11-01', description: 'Retainer to client account', debit: 0, credit: 5000, balance: 5000 },
    ],
  },
  {
    id: 'm5',
    matterNo: '150017',
    client: 'Penfold',
    description: 'Penfold – divorce, contested finances',
    matterType: 'Divorce – Contested',
    practiceArea: 'Family Law',
    status: 'In Progress',
    responsible: 'David Chen',
    state: 'England',
    lastActivity: '2026-11-19',
    conflict: 'Cleared',
    unbilledDisbursements: 155,
    parties: [
      { id: 'p17', role: 'Client', name: 'Anna Penfold', detail: 'Applicant', email: 'anna.penfold@email.com', phone: '07700 220145' },
      { id: 'p18', role: 'Other Side', name: 'Mark Penfold', detail: 'Respondent', email: 'm.penfold@email.com', phone: '07700 220900' },
      { id: 'p19', role: 'Other Side Solicitor', name: 'Harbour Family Law', detail: 'Respondent’s solicitor', email: 'clerks@harbourfamily.co.uk', phone: '01273 400 210' },
      { id: 'p20', role: 'Court / Registry', name: 'Central Family Court', detail: 'Court', email: 'centralfamily@justice.gov.uk', phone: '020 7421 8594' },
    ],
    criticalDates: [
      { id: 'd9', label: 'FDR', date: '2027-02-11' },
    ],
    info: [
      { label: 'File review', value: 'Form E outstanding from respondent' },
      { label: 'Children', value: 'Two, ages 8 and 11' },
      { label: 'Forum', value: 'Central Family Court' },
    ],
    correspondence: [
      { id: 'c18', kind: 'pdf', category: 'Documents', date: '2026-10-02', subject: 'Form A and Form E', author: 'David Chen', status: 'Filed' },
      { id: 'c19', kind: 'email', category: 'Emails', date: '2026-11-19', subject: 'Chasing respondent Form E', author: 'Sam Gibbs', status: 'Sent' },
    ],
    timeEntries: [
      { id: 't9', date: '2026-11-19', activity: 'Correspondence', description: 'Letter chasing Form E', hours: 0.4, rate: 185, author: 'Sam Gibbs', billed: false },
    ],
    invoices: [
      { id: 'i5', number: 'INV-23990', date: '2026-10-15', description: 'Interim bill', amount: 2400, status: 'Unpaid' },
    ],
    trust: [],
  },
  {
    id: 'm6',
    matterNo: '150018',
    client: 'Johnston',
    description: 'Johnston – commercial supply dispute',
    matterType: 'Commercial Litigation',
    practiceArea: 'Litigation',
    status: 'In Progress',
    responsible: 'Sarah Johnson',
    state: 'England',
    lastActivity: '2026-11-24',
    conflict: 'Cleared',
    unbilledDisbursements: 710,
    parties: [
      { id: 'p21', role: 'Client', name: 'Johnston Components Ltd', detail: 'Claimant', email: 'legal@johnston.example', phone: '0113 400 2200' },
      { id: 'p22', role: 'Other Side', name: 'Helix Manufacturing Ltd', detail: 'Defendant', email: 'disputes@helix.example', phone: '0114 200 1188' },
      { id: 'p23', role: 'Other Side Solicitor', name: 'Keene Dispute Resolution', detail: 'Defendant’s solicitor', email: 'partners@keene.legal', phone: '020 3890 4400' },
      { id: 'p24', role: 'Court / Registry', name: 'King’s Bench Division', detail: 'High Court', email: 'kjd.issue@justice.gov.uk', phone: '020 7947 6000' },
    ],
    criticalDates: [
      { id: 'd10', label: 'Defence due', date: '2026-12-16' },
    ],
    info: [
      { label: 'File review', value: 'Checks complete' },
      { label: 'Claim value', value: '£480,000' },
      { label: 'Claim number', value: 'KB-2026-001184' },
    ],
    correspondence: [
      { id: 'c20', kind: 'pdf', category: 'Documents', date: '2026-11-02', subject: 'Particulars of claim – sealed', author: 'Sarah Johnson', status: 'Filed' },
      { id: 'c21', kind: 'docx', category: 'Documents', date: '2026-11-24', subject: 'Reply to request for further information', author: 'Sarah Johnson', status: 'Draft' },
    ],
    timeEntries: [
      { id: 't10', date: '2026-11-24', activity: 'Drafting', description: 'Further information response', hours: 2.2, rate: 285, author: 'Sarah Johnson', billed: false },
    ],
    invoices: [
      { id: 'i6', number: 'INV-24122', date: '2026-11-05', description: 'Issue fee and profit costs on account', amount: 6200, status: 'Unpaid' },
    ],
    trust: [
      { id: 'tr6', date: '2026-10-28', description: 'Funds on account of costs', debit: 0, credit: 10000, balance: 10000 },
    ],
  },
  {
    id: 'm7',
    matterNo: '160002',
    client: 'Simpson',
    description: 'Simpson – mortgage and deed of variation',
    matterType: 'Mortgage / Deed',
    practiceArea: 'Conveyancing',
    status: 'Closed',
    responsible: 'Andrew Johnson',
    state: 'Wales',
    lastActivity: '2026-08-14',
    conflict: 'Cleared',
    unbilledDisbursements: 0,
    parties: [
      { id: 'p25', role: 'Client', name: 'Owen Simpson', detail: 'Borrower', email: 'owen.simpson@email.com', phone: '07700 663210' },
      { id: 'p26', role: 'Other Side', name: 'Barclays UK', detail: 'Lender', email: 'completions@barclays.example', phone: '0800 400 100' },
      { id: 'p27', role: 'Other Side Solicitor', name: 'Lender panel', detail: 'Separate representation', email: '', phone: '' },
      { id: 'p28', role: 'Court / Registry', name: 'HM Land Registry', detail: 'Wales office', email: 'customersupport@landregistry.gov.uk', phone: '0300 006 0411' },
    ],
    criticalDates: [
      { id: 'd11', label: 'Completion', date: '2026-08-14' },
    ],
    info: [
      { label: 'File review', value: 'Closed' },
      { label: 'Property', value: '12 Harbour View, Cardiff' },
      { label: 'Charge', value: 'Registered' },
    ],
    correspondence: [
      { id: 'c22', kind: 'pdf', category: 'Documents', date: '2026-08-14', subject: 'Completed deed and OS1 result', author: 'Andrew Johnson', status: 'Final' },
    ],
    timeEntries: [
      { id: 't11', date: '2026-08-10', activity: 'Attendance', description: 'Completion', hours: 1, rate: 285, author: 'Andrew Johnson', billed: true },
    ],
    invoices: [
      { id: 'i7', number: 'INV-22810', date: '2026-08-14', description: 'Final bill', amount: 1100, status: 'Paid' },
    ],
    trust: [
      { id: 'tr7', date: '2026-08-14', description: 'Completion monies in and out', debit: 240000, credit: 240000, balance: 0 },
    ],
  },
  {
    id: 'm8',
    matterNo: '150024',
    client: 'Parks',
    description: 'Parks – purchase of 9 Orchard Close',
    matterType: 'Purchase – Residential',
    practiceArea: 'Conveyancing',
    status: 'Property Inspection',
    responsible: 'Sam Gibbs',
    state: 'England',
    lastActivity: '2026-11-29',
    conflict: 'Cleared',
    unbilledDisbursements: 310,
    parties: [
      { id: 'p29', role: 'Client', name: 'Nina Parks', detail: 'Buyer', email: 'nina.parks@email.com', phone: '07700 778120' },
      { id: 'p30', role: 'Other Side', name: 'Thomas Reid', detail: 'Seller', email: 't.reid@email.com', phone: '07700 778900' },
      { id: 'p31', role: 'Other Side Solicitor', name: 'Reid & Co', detail: 'Seller’s solicitor', email: 'info@reidandco.co.uk', phone: '0121 400 9090' },
      { id: 'p32', role: 'Court / Registry', name: 'HM Land Registry', detail: 'Land registry', email: 'customersupport@landregistry.gov.uk', phone: '0300 006 0411' },
    ],
    criticalDates: [
      { id: 'd12', label: 'Survey', date: '2026-12-03' },
    ],
    info: [
      { label: 'File review', value: 'Survey instructed' },
      { label: 'Property', value: '9 Orchard Close, Birmingham B15' },
      { label: 'Price', value: '£415,000' },
    ],
    correspondence: [
      { id: 'c23', kind: 'email', category: 'Emails', date: '2026-11-29', subject: 'Surveyor instructed – access confirmed', author: 'Sam Gibbs', status: 'Sent' },
      { id: 'c24', kind: 'pdf', category: 'Documents', date: '2026-11-20', subject: 'Memorandum of sale', author: 'Sam Gibbs', status: 'Filed' },
    ],
    timeEntries: [
      { id: 't12', date: '2026-11-29', activity: 'Telephone', description: 'Call surveyor and client', hours: 0.4, rate: 185, author: 'Sam Gibbs', billed: false },
    ],
    invoices: [],
    trust: [
      { id: 'tr8', date: '2026-11-18', description: 'Search money received', debit: 0, credit: 400, balance: 400 },
    ],
  },
]
