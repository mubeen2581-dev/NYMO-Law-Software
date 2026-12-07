import type { Prisma } from '@prisma/client'
import { readDataMode } from './dataset'
import { prisma } from './db'
import type { Amendment, Claim, MatterStart, SabcState, Submission } from '@/lib/legal-aid/types'
import { seedState } from '@/lib/legal-aid/seed'

function asRecord(value: string): Record<string, string> {
  const parsed = JSON.parse(value) as Record<string, string>
  return parsed && typeof parsed === 'object' ? parsed : {}
}

export async function readLegalAid(): Promise<SabcState> {
  const [claims, matterStarts, submissions, amendments, workspace] = await Promise.all([
    prisma.laaClaim.findMany(),
    prisma.laaMatterStart.findMany(),
    prisma.laaSubmission.findMany(),
    prisma.laaAmendment.findMany(),
    prisma.laaWorkspace.findUnique({ where: { id: 1 } }),
  ])
  return {
    version: 1,
    claims: claims.map(row => ({
      id: row.id,
      matterRef: row.matterRef,
      officeId: row.officeId,
      area: row.area as Claim['area'],
      category: row.category,
      reportingMonth: row.reportingMonth,
      solicitor: row.solicitor,
      feeCode: row.feeCode,
      feeCodeOverridden: row.feeCodeOverridden,
      rulesVersion: row.rulesVersion,
      fields: asRecord(row.fieldsJson),
      included: row.included,
      accountOverride: row.accountOverride || undefined,
    })),
    matterStarts: matterStarts.map(row => ({
      id: row.id,
      officeId: row.officeId,
      area: row.area as MatterStart['area'],
      reportingMonth: row.reportingMonth,
      category: row.category,
      count: row.count,
    })),
    submissions: submissions.map(row => ({
      id: row.id,
      officeId: row.officeId,
      area: row.area as Submission['area'],
      reportingMonth: row.reportingMonth,
      filename: row.filename,
      format: 'csv',
      content: row.content,
      exportedAt: row.exportedAt,
      exportedBy: row.exportedBy,
      version: row.version,
      status: row.status as Submission['status'],
      submittedAt: row.submittedAt || undefined,
      laaReference: row.laaReference || undefined,
      reportedValue: row.reportedValue ?? undefined,
      calculatedValue: row.calculatedValue ?? undefined,
      portalErrors: row.portalErrors || undefined,
      paymentStatus: row.paymentStatus as Submission['paymentStatus'],
      claimIds: JSON.parse(row.claimIdsJson) as string[],
    })),
    amendments: amendments.map(row => ({
      id: row.id,
      claimId: row.claimId,
      area: row.area as Amendment['area'],
      form: row.form as Amendment['form'],
      reason: row.reason,
      requestedAt: row.requestedAt,
      requestedBy: row.requestedBy,
      status: row.status as Amendment['status'],
      voidRequested: row.voidRequested,
    })),
    approvals: workspace ? JSON.parse(workspace.approvalsJson) as SabcState['approvals'] : {},
  }
}

export async function writeLegalAid(state: SabcState) {
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await tx.laaClaim.deleteMany()
    await tx.laaMatterStart.deleteMany()
    await tx.laaSubmission.deleteMany()
    await tx.laaAmendment.deleteMany()
    if (state.claims.length) {
      await tx.laaClaim.createMany({
        data: state.claims.map(claim => ({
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
          fieldsJson: JSON.stringify(claim.fields || {}),
          included: claim.included,
          accountOverride: claim.accountOverride || '',
        })),
      })
    }
    if (state.matterStarts.length) {
      await tx.laaMatterStart.createMany({ data: state.matterStarts })
    }
    if (state.submissions.length) {
      await tx.laaSubmission.createMany({
        data: state.submissions.map(row => ({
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
          claimIdsJson: JSON.stringify(row.claimIds || []),
        })),
      })
    }
    if (state.amendments.length) {
      await tx.laaAmendment.createMany({ data: state.amendments })
    }
    await tx.laaWorkspace.upsert({
      where: { id: 1 },
      update: { approvalsJson: JSON.stringify(state.approvals || {}) },
      create: { id: 1, approvalsJson: JSON.stringify(state.approvals || {}) },
    })
  })
}

const EMPTY_LEGAL_AID: SabcState = { version: 1, claims: [], matterStarts: [], submissions: [], amendments: [], approvals: {} }

export async function resetLegalAid() {
  const mode = await readDataMode(prisma)
  await writeLegalAid(mode === 'live' ? EMPTY_LEGAL_AID : seedState())
  return readLegalAid()
}

export function isSabcState(value: unknown): value is SabcState {
  if (!value || typeof value !== 'object') return false
  const state = value as SabcState
  return Array.isArray(state.claims) && Array.isArray(state.matterStarts) && Array.isArray(state.submissions) && Array.isArray(state.amendments)
}
