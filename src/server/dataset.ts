import type { PrismaClient } from '@prisma/client'
import { seedState } from '@/lib/legal-aid/seed'

const clients = [
  { ref: 'CL/2024/0021', name: 'James Robertson', type: 'Individual', email: 'james.robertson@email.com', phone: '07700 900123', address: '14 Maple Street, London, E1 4AB', dob: '1985-03-14', status: 'Active', amlStatus: 'Verified', createdAt: new Date('2024-01-15') },
  { ref: 'CL/2024/0034', name: 'Sarah Mitchell', type: 'Individual', email: 'sarah.m@email.com', phone: '07700 900456', address: '8 Oak Avenue, Birmingham, B2 5CD', dob: '1991-07-22', status: 'Active', amlStatus: 'Verified', createdAt: new Date('2024-02-08') },
  { ref: 'CL/2024/0047', name: 'Patel & Sons Ltd', type: 'Business', email: 'info@patelsons.co.uk', phone: '0121 456 7890', address: '55 Commerce Road, Manchester, M1 2EF', dob: '', status: 'Active', amlStatus: 'Verified', createdAt: new Date('2024-02-20') },
  { ref: 'CL/2024/0059', name: 'Mohammed Al-Hassan', type: 'Individual', email: 'm.alhassan@email.com', phone: '07700 900789', address: '23 Victoria Road, Leeds, LS1 3GH', dob: '1978-11-05', status: 'Active', amlStatus: 'Pending', createdAt: new Date('2024-03-01') },
  { ref: 'CL/2024/0063', name: 'Emma Thompson', type: 'Individual', email: 'emma.t@email.com', phone: '07700 900234', address: '7 Elm Close, Bristol, BS1 4IJ', dob: '1995-05-30', status: 'Active', amlStatus: 'Verified', createdAt: new Date('2024-03-14') },
  { ref: 'CL/2024/0071', name: 'David & Linda Okafor', type: 'Individual', email: 'okafor.family@email.com', phone: '07700 900567', address: '31 Birch Lane, Nottingham, NG1 5KL', dob: '1972-09-18', status: 'Active', amlStatus: 'Verified', createdAt: new Date('2024-03-28') },
  { ref: 'CL/2024/0082', name: 'Greenfield Properties Ltd', type: 'Business', email: 'legal@greenfield.co.uk', phone: '0115 987 6543', address: '90 Business Park, Sheffield, S1 6MN', dob: '', status: 'Active', amlStatus: 'Verified', createdAt: new Date('2024-04-05') },
  { ref: 'CL/2024/0094', name: 'Yusuf Ibrahim', type: 'Individual', email: 'y.ibrahim@email.com', phone: '07700 900890', address: '15 Cedar Street, Liverpool, L1 7OP', dob: '1988-12-01', status: 'Inactive', amlStatus: 'Not Started', createdAt: new Date('2024-04-18') },
]

export async function clearBusinessData(db: PrismaClient) {
  await db.$transaction([
    db.timeEntry.deleteMany(),
    db.invoice.deleteMany(),
    db.matter.deleteMany(),
    db.client.deleteMany(),
    db.laaClaim.deleteMany(),
    db.laaMatterStart.deleteMany(),
    db.laaSubmission.deleteMany(),
    db.laaAmendment.deleteMany(),
    db.auditEvent.deleteMany(),
  ])
  await db.laaWorkspace.upsert({
    where: { id: 1 },
    update: { approvalsJson: '{}' },
    create: { id: 1, approvalsJson: '{}' },
  })
}

export async function seedBusinessData(db: PrismaClient) {
  await clearBusinessData(db)
  await db.client.createMany({ data: clients })
  const rows = await db.client.findMany()
  const byRef = Object.fromEntries(rows.map(row => [row.ref, row.id]))
  await db.matter.createMany({
    data: [
      { ref: 'NYM/2024/CR/001', title: 'R v Robertson', clientId: byRef['CL/2024/0021'], practiceArea: 'Criminal Law', solicitor: 'Sarah Johnson', status: 'Active', openedDate: '2024-01-20', courtDate: '2024-12-15', valuePence: 450000, legalAid: true, legalAidRef: '1A123B', priority: 'High' },
      { ref: 'NYM/2024/FAM/002', title: 'Mitchell v Mitchell (Divorce)', clientId: byRef['CL/2024/0034'], practiceArea: 'Family Law', solicitor: 'David Chen', status: 'Active', openedDate: '2024-02-10', courtDate: '2025-01-20', valuePence: 720000, legalAid: false, priority: 'Medium' },
      { ref: 'NYM/2024/IMM/003', title: 'Patel Family Visa Application', clientId: byRef['CL/2024/0047'], practiceArea: 'Immigration', solicitor: 'Priya Sharma', status: 'Active', openedDate: '2024-02-22', valuePence: 380000, legalAid: false, priority: 'High' },
      { ref: 'NYM/2024/CON/004', title: '14 Maple Street Purchase', clientId: byRef['CL/2024/0059'], practiceArea: 'Conveyancing', solicitor: 'Sarah Johnson', status: 'Active', openedDate: '2024-03-05', valuePence: 185000, legalAid: false, priority: 'Medium' },
      { ref: 'NYM/2024/EMP/005', title: 'Thompson v Retail Co (Unfair Dismissal)', clientId: byRef['CL/2024/0063'], practiceArea: 'Employment', solicitor: 'David Chen', status: 'Pending', openedDate: '2024-03-16', courtDate: '2025-02-10', valuePence: 550000, legalAid: true, legalAidRef: '1A123B', priority: 'High' },
      { ref: 'NYM/2024/PI/006', title: 'Okafor Road Traffic Accident Claim', clientId: byRef['CL/2024/0071'], practiceArea: 'Personal Injury', solicitor: 'Priya Sharma', status: 'Active', openedDate: '2024-04-01', valuePence: 1250000, legalAid: false, priority: 'Medium' },
      { ref: 'NYM/2024/CON/007', title: 'Greenfield Commercial Purchase', clientId: byRef['CL/2024/0082'], practiceArea: 'Conveyancing', solicitor: 'Sarah Johnson', status: 'Active', openedDate: '2024-04-08', valuePence: 420000, legalAid: false, priority: 'High' },
      { ref: 'NYM/2024/WP/008', title: 'Robertson Estate Administration', clientId: byRef['CL/2024/0021'], practiceArea: 'Wills & Probate', solicitor: 'David Chen', status: 'Active', openedDate: '2024-04-20', valuePence: 280000, legalAid: false, priority: 'Low' },
    ],
  })
  await db.timeEntry.createMany({
    data: [
      { date: '2024-11-20', solicitor: 'Sarah Johnson', clientName: 'James Robertson', caseRef: 'NYM/2024/CR/001', description: 'Attendance at police station – interview under caution', hours: 3.5, ratePence: 18500, chargeable: true, billed: false },
      { date: '2024-11-19', solicitor: 'David Chen', clientName: 'Sarah Mitchell', caseRef: 'NYM/2024/FAM/002', description: 'Draft financial consent order', hours: 2, ratePence: 18500, chargeable: true, billed: true },
      { date: '2024-11-19', solicitor: 'Priya Sharma', clientName: 'Patel & Sons Ltd', caseRef: 'NYM/2024/IMM/003', description: 'Review and prepare visa application documents', hours: 4, ratePence: 19500, chargeable: true, billed: false },
      { date: '2024-11-18', solicitor: 'Sarah Johnson', clientName: 'Mohammed Al-Hassan', caseRef: 'NYM/2024/CON/004', description: 'Review search results and report to client', hours: 1.5, ratePence: 18500, chargeable: true, billed: false },
      { date: '2024-11-18', solicitor: 'David Chen', clientName: 'Emma Thompson', caseRef: 'NYM/2024/EMP/005', description: 'Drafting ET1 claim form', hours: 3, ratePence: 18500, chargeable: true, billed: false },
    ],
  })
  await db.invoice.createMany({
    data: [
      { ref: 'INV/2024/0145', clientName: 'James Robertson', caseRef: 'NYM/2024/CR/001', amountPence: 225000, vatPence: 45000, totalPence: 270000, status: 'Outstanding', dueDate: '2024-11-30', issuedDate: '2024-10-31', type: 'Part Payment' },
      { ref: 'INV/2024/0146', clientName: 'Sarah Mitchell', caseRef: 'NYM/2024/FAM/002', amountPence: 360000, vatPence: 72000, totalPence: 432000, status: 'Paid', dueDate: '2024-10-15', issuedDate: '2024-09-15', type: 'Invoice' },
      { ref: 'INV/2024/0147', clientName: 'Mohammed Al-Hassan', caseRef: 'NYM/2024/CON/004', amountPence: 92500, vatPence: 18500, totalPence: 111000, status: 'Outstanding', dueDate: '2024-12-01', issuedDate: '2024-11-01', type: 'Invoice' },
      { ref: 'INV/2024/0148', clientName: 'Greenfield Properties Ltd', caseRef: 'NYM/2024/CON/007', amountPence: 210000, vatPence: 42000, totalPence: 252000, status: 'Overdue', dueDate: '2024-10-28', issuedDate: '2024-09-28', type: 'Invoice' },
      { ref: 'INV/2024/0149', clientName: 'Emma Thompson', caseRef: 'NYM/2024/EMP/005', amountPence: 120000, vatPence: 24000, totalPence: 144000, status: 'Draft', dueDate: '2024-12-15', issuedDate: '2024-11-15', type: 'Invoice' },
    ],
  })
  const legalAid = seedState()
  await db.laaClaim.createMany({
    data: legalAid.claims.map(claim => ({
      id: claim.id,
      matterRef: claim.matterRef,
      officeId: claim.officeId,
      area: claim.area,
      category: claim.category,
      reportingMonth: claim.reportingMonth,
      solicitor: claim.solicitor,
      feeCode: claim.feeCode,
      feeCodeOverridden: claim.feeCodeOverridden,
      rulesVersion: claim.rulesVersion,
      fieldsJson: JSON.stringify(claim.fields),
      included: claim.included,
      accountOverride: claim.accountOverride || '',
    })),
  })
  await db.laaMatterStart.createMany({ data: legalAid.matterStarts })
  await db.laaSubmission.createMany({
    data: legalAid.submissions.map(row => ({
      id: row.id,
      officeId: row.officeId,
      area: row.area,
      reportingMonth: row.reportingMonth,
      filename: row.filename,
      format: row.format,
      content: row.content,
      exportedAt: row.exportedAt,
      exportedBy: row.exportedBy,
      version: row.version,
      status: row.status,
      submittedAt: row.submittedAt || '',
      laaReference: row.laaReference || '',
      reportedValue: row.reportedValue ?? null,
      calculatedValue: row.calculatedValue ?? null,
      portalErrors: row.portalErrors || '',
      paymentStatus: row.paymentStatus,
      claimIdsJson: JSON.stringify(row.claimIds),
    })),
  })
}

export async function readDataMode(db: PrismaClient): Promise<'demo' | 'live'> {
  const row = await db.appSetting.findUnique({ where: { id: 1 } })
  if (!row) {
    const fromEnv = process.env.DATA_MODE === 'live' ? 'live' : 'demo'
    await db.appSetting.create({ data: { id: 1, dataMode: fromEnv } })
    return fromEnv
  }
  return row.dataMode === 'live' ? 'live' : 'demo'
}

export async function writeDataMode(db: PrismaClient, mode: 'demo' | 'live') {
  if (mode === 'live') await clearBusinessData(db)
  else await seedBusinessData(db)
  await db.appSetting.upsert({
    where: { id: 1 },
    update: { dataMode: mode },
    create: { id: 1, dataMode: mode },
  })
}
