import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/server/password'
import { seedBusinessData } from '../src/server/dataset'

const prisma = new PrismaClient()
const DEMO_PASSWORD = 'password'

const staff = [
  { name: 'Sarah Johnson', roleLabel: 'Solicitor', email: 'sarah.johnson@nymolaw.co.uk', phone: '0207 123 4567' },
  { name: 'David Chen', roleLabel: 'Solicitor', email: 'david.chen@nymolaw.co.uk', phone: '0207 123 4568' },
  { name: 'Priya Sharma', roleLabel: 'Solicitor', email: 'priya.sharma@nymolaw.co.uk', phone: '0207 123 4569' },
  { name: 'Michael Brown', roleLabel: 'Paralegal', email: 'm.brown@nymolaw.co.uk', phone: '0207 123 4570' },
  { name: 'Lisa Wang', roleLabel: 'Legal Secretary', email: 'l.wang@nymolaw.co.uk', phone: '0207 123 4571' },
  { name: 'Robert Ahmed', roleLabel: 'Firm Administrator', email: 'r.ahmed@nymolaw.co.uk', phone: '0207 123 4572' },
  { name: 'Accounts Team', roleLabel: 'Accounts Team', email: 'accounts@nymolaw.co.uk', phone: '0207 123 4573' },
]

async function main() {
  if (!(await prisma.user.count())) {
    const passwordHash = hashPassword(DEMO_PASSWORD)
    await prisma.user.createMany({ data: staff.map(person => ({ ...person, passwordHash, office: 'London' })) })
    console.log('Created sign-in accounts. Demo password for every user: password')
  }
  if (await prisma.appSetting.findUnique({ where: { id: 1 } })) {
    console.log('Data mode is already set. Seed skipped.')
    return
  }
  const mode = process.env.DATA_MODE === 'live' ? 'live' : 'demo'
  if (mode === 'demo' && !(await prisma.client.count())) await seedBusinessData(prisma)
  await prisma.appSetting.create({ data: { id: 1, dataMode: mode } })
  console.log(mode === 'live' ? 'Production mode: workspace left empty.' : 'Development mode: demonstration records loaded.')
}

main()
  .catch(error => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
