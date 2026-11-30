export const mockClients = [
  { id: '1', ref: 'CL/2024/0021', name: 'James Robertson', type: 'Individual', email: 'james.robertson@email.com', phone: '07700 900123', address: '14 Maple Street, London, E1 4AB', dob: '1985-03-14', status: 'Active', cases: 2, amlStatus: 'Verified', createdAt: '2024-01-15' },
  { id: '2', ref: 'CL/2024/0034', name: 'Sarah Mitchell', type: 'Individual', email: 'sarah.m@email.com', phone: '07700 900456', address: '8 Oak Avenue, Birmingham, B2 5CD', dob: '1991-07-22', status: 'Active', cases: 1, amlStatus: 'Verified', createdAt: '2024-02-08' },
  { id: '3', ref: 'CL/2024/0047', name: 'Patel & Sons Ltd', type: 'Business', email: 'info@patelsons.co.uk', phone: '0121 456 7890', address: '55 Commerce Road, Manchester, M1 2EF', dob: '', status: 'Active', cases: 3, amlStatus: 'Verified', createdAt: '2024-02-20' },
  { id: '4', ref: 'CL/2024/0059', name: 'Mohammed Al-Hassan', type: 'Individual', email: 'm.alhassan@email.com', phone: '07700 900789', address: '23 Victoria Road, Leeds, LS1 3GH', dob: '1978-11-05', status: 'Active', cases: 1, amlStatus: 'Pending', createdAt: '2024-03-01' },
  { id: '5', ref: 'CL/2024/0063', name: 'Emma Thompson', type: 'Individual', email: 'emma.t@email.com', phone: '07700 900234', address: '7 Elm Close, Bristol, BS1 4IJ', dob: '1995-05-30', status: 'Active', cases: 1, amlStatus: 'Verified', createdAt: '2024-03-14' },
  { id: '6', ref: 'CL/2024/0071', name: 'David & Linda Okafor', type: 'Individual', email: 'okafor.family@email.com', phone: '07700 900567', address: '31 Birch Lane, Nottingham, NG1 5KL', dob: '1972-09-18', status: 'Active', cases: 2, amlStatus: 'Verified', createdAt: '2024-03-28' },
  { id: '7', ref: 'CL/2024/0082', name: 'Greenfield Properties Ltd', type: 'Business', email: 'legal@greenfield.co.uk', phone: '0115 987 6543', address: '90 Business Park, Sheffield, S1 6MN', dob: '', status: 'Active', cases: 4, amlStatus: 'Verified', createdAt: '2024-04-05' },
  { id: '8', ref: 'CL/2024/0094', name: 'Yusuf Ibrahim', type: 'Individual', email: 'y.ibrahim@email.com', phone: '07700 900890', address: '15 Cedar Street, Liverpool, L1 7OP', dob: '1988-12-01', status: 'Inactive', cases: 0, amlStatus: 'Not Started', createdAt: '2024-04-18' },
]

export const mockCases = [
  { id: '1', ref: 'NYM/2024/CR/001', title: 'R v Robertson', client: 'James Robertson', clientId: '1', practiceArea: 'Criminal Law', solicitor: 'Sarah Johnson', status: 'Active', openedDate: '2024-01-20', courtDate: '2024-12-15', value: 4500, legalAid: true, legalAidRef: 'LAA/2024/00123', priority: 'High' },
  { id: '2', ref: 'NYM/2024/FAM/002', title: 'Mitchell v Mitchell (Divorce)', client: 'Sarah Mitchell', clientId: '2', practiceArea: 'Family Law', solicitor: 'David Chen', status: 'Active', openedDate: '2024-02-10', courtDate: '2025-01-20', value: 7200, legalAid: false, legalAidRef: '', priority: 'Medium' },
  { id: '3', ref: 'NYM/2024/IMM/003', title: 'Patel Family Visa Application', client: 'Patel & Sons Ltd', clientId: '3', practiceArea: 'Immigration', solicitor: 'Priya Sharma', status: 'Active', openedDate: '2024-02-22', courtDate: '', value: 3800, legalAid: false, legalAidRef: '', priority: 'High' },
  { id: '4', ref: 'NYM/2024/CON/004', title: '14 Maple Street Purchase', client: 'Mohammed Al-Hassan', clientId: '4', practiceArea: 'Conveyancing', solicitor: 'Sarah Johnson', status: 'Active', openedDate: '2024-03-05', courtDate: '', value: 1850, legalAid: false, legalAidRef: '', priority: 'Medium' },
  { id: '5', ref: 'NYM/2024/EMP/005', title: 'Thompson v Retail Co (Unfair Dismissal)', client: 'Emma Thompson', clientId: '5', practiceArea: 'Employment', solicitor: 'David Chen', status: 'Pending', openedDate: '2024-03-16', courtDate: '2025-02-10', value: 5500, legalAid: true, legalAidRef: 'LAA/2024/00287', priority: 'High' },
  { id: '6', ref: 'NYM/2024/PI/006', title: 'Okafor Road Traffic Accident Claim', client: 'David & Linda Okafor', clientId: '6', practiceArea: 'Personal Injury', solicitor: 'Priya Sharma', status: 'Active', openedDate: '2024-04-01', courtDate: '', value: 12500, legalAid: false, legalAidRef: '', priority: 'Medium' },
  { id: '7', ref: 'NYM/2024/CON/007', title: 'Greenfield Commercial Purchase', client: 'Greenfield Properties Ltd', clientId: '7', practiceArea: 'Conveyancing', solicitor: 'Sarah Johnson', status: 'Active', openedDate: '2024-04-08', courtDate: '', value: 4200, legalAid: false, legalAidRef: '', priority: 'High' },
  { id: '8', ref: 'NYM/2024/WP/008', title: 'Robertson Estate Administration', client: 'James Robertson', clientId: '1', practiceArea: 'Wills & Probate', solicitor: 'David Chen', status: 'Active', openedDate: '2024-04-20', courtDate: '', value: 2800, legalAid: false, legalAidRef: '', priority: 'Low' },
]

export const mockStaff = [
  { id: '1', name: 'Sarah Johnson', role: 'Solicitor', practiceAreas: ['Criminal Law', 'Conveyancing'], email: 'sarah.johnson@nymolaw.co.uk', phone: '0207 123 4567', office: 'London', status: 'Active', activeCases: 12, billableHours: 142 },
  { id: '2', name: 'David Chen', role: 'Solicitor', practiceAreas: ['Family Law', 'Wills & Probate'], email: 'david.chen@nymolaw.co.uk', phone: '0207 123 4568', office: 'London', status: 'Active', activeCases: 9, billableHours: 118 },
  { id: '3', name: 'Priya Sharma', role: 'Solicitor', practiceAreas: ['Immigration', 'Personal Injury'], email: 'priya.sharma@nymolaw.co.uk', phone: '0207 123 4569', office: 'London', status: 'Active', activeCases: 11, billableHours: 135 },
  { id: '4', name: 'Michael Brown', role: 'Paralegal', practiceAreas: ['Criminal Law'], email: 'm.brown@nymolaw.co.uk', phone: '0207 123 4570', office: 'London', status: 'Active', activeCases: 6, billableHours: 94 },
  { id: '5', name: 'Lisa Wang', role: 'Legal Secretary', practiceAreas: [], email: 'l.wang@nymolaw.co.uk', phone: '0207 123 4571', office: 'London', status: 'Active', activeCases: 0, billableHours: 0 },
  { id: '6', name: 'Robert Ahmed', role: 'Firm Administrator', practiceAreas: [], email: 'r.ahmed@nymolaw.co.uk', phone: '0207 123 4572', office: 'London', status: 'Active', activeCases: 0, billableHours: 0 },
]

export const mockInvoices = [
  { id: '1', ref: 'INV/2024/0145', client: 'James Robertson', caseRef: 'NYM/2024/CR/001', amount: 2250, vat: 450, total: 2700, status: 'Outstanding', dueDate: '2024-11-30', issuedDate: '2024-10-31', type: 'Part Payment' },
  { id: '2', ref: 'INV/2024/0146', client: 'Sarah Mitchell', caseRef: 'NYM/2024/FAM/002', amount: 3600, vat: 720, total: 4320, status: 'Paid', dueDate: '2024-10-15', issuedDate: '2024-09-15', type: 'Invoice' },
  { id: '3', ref: 'INV/2024/0147', client: 'Mohammed Al-Hassan', caseRef: 'NYM/2024/CON/004', amount: 925, vat: 185, total: 1110, status: 'Outstanding', dueDate: '2024-12-01', issuedDate: '2024-11-01', type: 'Invoice' },
  { id: '4', ref: 'INV/2024/0148', client: 'Greenfield Properties Ltd', caseRef: 'NYM/2024/CON/007', amount: 2100, vat: 420, total: 2520, status: 'Overdue', dueDate: '2024-10-28', issuedDate: '2024-09-28', type: 'Invoice' },
  { id: '5', ref: 'INV/2024/0149', client: 'Emma Thompson', caseRef: 'NYM/2024/EMP/005', amount: 1200, vat: 240, total: 1440, status: 'Draft', dueDate: '2024-12-15', issuedDate: '2024-11-15', type: 'Invoice' },
]

export const mockLegalAidCases = [
  { id: '1', caseRef: 'NYM/2024/CR/001', client: 'James Robertson', laaRef: 'LAA/2024/00123', category: 'Crime Lower', feeScheme: 'Standard Fee', status: 'Active', claimStatus: 'Pending', totalClaimed: 0, feeCode: 'FGCR1', solicitor: 'Sarah Johnson' },
  { id: '2', caseRef: 'NYM/2024/EMP/005', client: 'Emma Thompson', laaRef: 'LAA/2024/00287', category: 'Employment', feeScheme: 'Controlled Work', status: 'Active', claimStatus: 'Draft', totalClaimed: 0, feeCode: 'FGEM2', solicitor: 'David Chen' },
  { id: '3', caseRef: 'NYM/2024/FAM/009', client: 'Patricia Yates', laaRef: 'LAA/2024/00312', category: 'Family', feeScheme: 'Family Mediation', status: 'Closed', claimStatus: 'Submitted', totalClaimed: 1240, feeCode: 'FGFM1', solicitor: 'David Chen' },
]

export const mockTimeEntries = [
  { id: '1', date: '2024-11-20', solicitor: 'Sarah Johnson', client: 'James Robertson', caseRef: 'NYM/2024/CR/001', description: 'Attendance at police station – interview under caution', hours: 3.5, rate: 185, chargeable: true, billed: false },
  { id: '2', date: '2024-11-19', solicitor: 'David Chen', client: 'Sarah Mitchell', caseRef: 'NYM/2024/FAM/002', description: 'Draft financial consent order', hours: 2.0, rate: 185, chargeable: true, billed: true },
  { id: '3', date: '2024-11-19', solicitor: 'Priya Sharma', client: 'Patel & Sons Ltd', caseRef: 'NYM/2024/IMM/003', description: 'Review and prepare visa application documents', hours: 4.0, rate: 195, chargeable: true, billed: false },
  { id: '4', date: '2024-11-18', solicitor: 'Sarah Johnson', client: 'Mohammed Al-Hassan', caseRef: 'NYM/2024/CON/004', description: 'Review search results and report to client', hours: 1.5, rate: 185, chargeable: true, billed: false },
  { id: '5', date: '2024-11-18', solicitor: 'David Chen', client: 'Emma Thompson', caseRef: 'NYM/2024/EMP/005', description: 'Drafting ET1 claim form', hours: 3.0, rate: 185, chargeable: true, billed: false },
]

export const dashboardStats = {
  activeCases: 47,
  newClients: 8,
  upcomingAppointments: 12,
  courtDates: 5,
  outstandingTasks: 23,
  caseDeadlines: 7,
  outstandingInvoices: 18450,
  legalAidPending: 4,
  monthlyRevenue: 42380,
  staffActive: 6,
}

export const monthlyRevenueData = [
  { month: 'Jun', revenue: 28400, target: 35000 },
  { month: 'Jul', revenue: 31200, target: 35000 },
  { month: 'Aug', revenue: 29800, target: 35000 },
  { month: 'Sep', revenue: 36500, target: 35000 },
  { month: 'Oct', revenue: 38200, target: 40000 },
  { month: 'Nov', revenue: 42380, target: 40000 },
]

export const casesByAreaData = [
  { area: 'Criminal', count: 12, color: '#3253b7' },
  { area: 'Family', count: 9, color: '#d4a822' },
  { area: 'Conveyancing', count: 11, color: '#10b981' },
  { area: 'Immigration', count: 7, color: '#f59e0b' },
  { area: 'Employment', count: 5, color: '#6366f1' },
  { area: 'Other', count: 3, color: '#94a3b8' },
]
