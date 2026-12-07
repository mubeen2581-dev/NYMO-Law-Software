export interface ClientRecord {
  id: string
  ref: string
  name: string
  type: string
  email: string
  phone: string
  address: string
  dob: string
  status: string
  amlStatus: string
  cases: number
  createdAt: string
}

export interface MatterRecord {
  id: string
  ref: string
  title: string
  client: string
  clientId: string
  practiceArea: string
  solicitor: string
  status: string
  openedDate: string
  courtDate: string
  value: number
  legalAid: boolean
  legalAidRef: string
  priority: string
}

export interface StaffRecord {
  id: string
  name: string
  role: string
  practiceAreas: string[]
  email: string
  phone: string
  office: string
  status: string
  activeCases: number
  billableHours: number
}

export interface TimeRecord {
  id: string
  date: string
  solicitor: string
  client: string
  caseRef: string
  description: string
  hours: number
  rate: number
  chargeable: boolean
  billed: boolean
}

export interface InvoiceRecord {
  id: string
  ref: string
  client: string
  caseRef: string
  amount: number
  vat: number
  total: number
  status: string
  dueDate: string
  issuedDate: string
  type: string
}
