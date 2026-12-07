'use client'

import { useEffect, useMemo, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'
import { currentAccess } from '@/lib/access'
import { api } from '@/lib/api'
import { FEE_RULES, RULES_VERSION, feeRule, feesForArea, suggestFee } from '@/lib/legal-aid/feeCodes'
import { estimatePayable, nilExport, prepareExport } from '@/lib/legal-aid/export'
import { batchKey, monthLabel, previousMonth, submissionPeriod, ucnFrom, ufnFrom } from '@/lib/legal-aid/format'
import { OFFICES, officeById } from '@/lib/legal-aid/offices'
import { loadState, resetState, saveState } from '@/lib/legal-aid/store'
import type { Amendment, AreaOfLaw, Claim, SabcState, Submission, SubmissionStatus } from '@/lib/legal-aid/types'
import { validateBatch } from '@/lib/legal-aid/validate'
import { formatCurrency } from '@/lib/utils'
import { CheckCircle, Download, FileText, Scale } from 'lucide-react'

type Tab = 'bulk' | 'matters' | 'fees' | 'submissions' | 'reporting'

const AREAS: AreaOfLaw[] = ['Civil', 'Crime', 'Mediation']

const EDIT_FIELDS: Record<AreaOfLaw, string[]> = {
  Civil: ['CLIENT_FORENAME', 'CLIENT_SURNAME', 'CLIENT_DATE_OF_BIRTH', 'UCN', 'CLIENT_POST_CODE', 'CASE_START_DATE', 'CASE_ID', 'UFN', 'WORK_CONCLUDED_DATE', 'matterType', 'CASE_STAGE_LEVEL', 'OUTCOME_CODE', 'PROFIT_COST', 'DISBURSEMENTS_AMOUNT', 'DISBURSEMENTS_VAT', 'VAT_INDICATOR'],
  Crime: ['CLIENT_SURNAME', 'CLIENT_FORENAME', 'GENDER', 'ETHNICITY', 'DISABILITY', 'UFN', 'matterType', 'REP_ORDER_DATE', 'STANDARD_FEE_CAT', 'OUTCOME_CODE', 'CRIME_MATTER_TYPE', 'WORK_CONCLUDED_DATE', 'POLICE_STATION', 'PROFIT_COST', 'DISBURSEMENTS_AMOUNT', 'TRAVEL_COSTS', 'TRAVEL_WAITING_COSTS', 'DISBURSEMENTS_VAT', 'VAT_INDICATOR'],
  Mediation: ['CLIENT_FORENAME', 'CLIENT_SURNAME', 'CLIENT_DATE_OF_BIRTH', 'UCN', 'CLIENT_POST_CODE', 'CLIENT2_FORENAME', 'CLIENT2_SURNAME', 'CLIENT2_DATE_OF_BIRTH', 'CLIENT2_UCN', 'CASE_START_DATE', 'CASE_ID', 'UNIQUE_CASE_ID', 'MED_CONCLUDED_DATE', 'matterType', 'OUTCOME_CODE', 'NUMBER_OF_MEDIATION_SESSIONS', 'MEDIATION_TIME', 'OUTREACH', 'REFERRAL', 'DISBURSEMENTS_AMOUNT', 'DISBURSEMENTS_VAT', 'VAT_INDICATOR'],
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function latestFor(claimId: string, submissions: Submission[]) {
  return [...submissions].reverse().find(row => row.claimIds.includes(claimId))
}

function clientName(claim: Claim) {
  const fields = claim.fields
  return [fields.CLIENT_FORENAME, fields.CLIENT_SURNAME].filter(Boolean).join(' ') || claim.matterRef
}

function blankClaim(state: SabcState, officeId: string, area: AreaOfLaw, month: string, solicitor: string): Claim {
  const rule = feesForArea(area)[0]
  const office = officeById(officeId)
  const used = state.claims.map(claim => Number(claim.fields.CASE_ID)).filter(value => Number.isFinite(value))
  const caseId = String((used.length ? Math.max(...used) : 0) + 1).padStart(3, '0')
  const start = `${month}-02`
  const concluded = `${month}-15`
  const prefix = area === 'Crime' ? 'CR' : area === 'Mediation' ? 'MED' : 'CIV'
  const matterRef = `NYM/${month.slice(0, 4)}/${prefix}/${caseId}`
  const fields: Record<string, string> = {
    FEE_CODE: rule?.code || '',
    CLIENT_FORENAME: '',
    CLIENT_SURNAME: '',
    GENDER: 'F',
    ETHNICITY: '99',
    DISABILITY: 'NCD',
    VAT_INDICATOR: 'N',
    PROFIT_COST: '0.00',
    DISBURSEMENTS_AMOUNT: '0.00',
    DISBURSEMENTS_VAT: '0.00',
  }
  if (area === 'Crime') {
    Object.assign(fields, {
      matterType: rule?.stageValue || 'INVA',
      UFN: ufnFrom(start, caseId),
      OUTCOME_CODE: 'CN01',
      CRIME_MATTER_TYPE: '1',
      TRAVEL_COSTS: '0.00',
      TRAVEL_WAITING_COSTS: '0.00',
      WORK_CONCLUDED_DATE: concluded,
      DUTY_SOLICITOR: 'N',
      YOUTH_COURT: 'N',
      ...(rule?.standardFeeCategory ? { REP_ORDER_DATE: start, STANDARD_FEE_CAT: rule.standardFeeCategory } : {}),
    })
  } else if (area === 'Mediation') {
    Object.assign(fields, {
      matterType: rule?.stageValue || 'ASST',
      CASE_START_DATE: start,
      CASE_ID: caseId,
      CLIENT_DATE_OF_BIRTH: '',
      CLIENT_POST_CODE: '',
      CASE_REF_NUMBER: matterRef,
      UNIQUE_CASE_ID: ufnFrom(start, caseId),
      MED_CONCLUDED_DATE: concluded,
      CLIENT_LEGALLY_AIDED: '1',
      OUTREACH: '000',
      REFERRAL: '02',
      NUMBER_OF_MEDIATION_SESSIONS: '1',
      MEDIATION_TIME: '60',
    })
  } else {
    Object.assign(fields, {
      CASE_START_DATE: start,
      CASE_ID: caseId,
      UFN: ufnFrom(start, caseId),
      CLIENT_DATE_OF_BIRTH: '',
      CLIENT_POST_CODE: '',
      SCHEDULE_REFERENCE: office?.schedules[area] || '',
      CASE_REF_NUMBER: matterRef,
      matterType: rule?.matterTypes1?.[0] ? `${rule.matterTypes1[0]}:LHAC` : 'HRNT:LHAC',
      CASE_STAGE_LEVEL: rule?.stageValue || 'LC',
      OUTCOME_CODE: rule?.outcomes?.[0] || 'LF',
      WORK_CONCLUDED_DATE: concluded,
      COUNSEL_COST: '0.00',
      LEGACY_CASE: 'N',
      LONDON_NONLONDON_RATE: office?.london ? 'L' : 'N',
    })
  }
  return {
    id: `claim-${Date.now()}`,
    matterRef,
    officeId,
    area,
    category: rule?.category || area,
    reportingMonth: month,
    solicitor,
    feeCode: rule?.code || '',
    feeCodeOverridden: false,
    rulesVersion: RULES_VERSION,
    fields,
    included: true,
  }
}

function prepareClaim(claim: Claim): Claim {
  const fields: Record<string, string> = { ...claim.fields, FEE_CODE: claim.feeCode }
  if (claim.area !== 'Crime' && fields.CASE_START_DATE && fields.CASE_ID) fields.UFN = ufnFrom(fields.CASE_START_DATE, fields.CASE_ID)
  if (fields.CLIENT_DATE_OF_BIRTH && fields.CLIENT_FORENAME && fields.CLIENT_SURNAME) {
    fields.UCN = ucnFrom(fields.CLIENT_DATE_OF_BIRTH, fields.CLIENT_FORENAME, fields.CLIENT_SURNAME)
  }
  if (fields.CLIENT2_DATE_OF_BIRTH && fields.CLIENT2_FORENAME && fields.CLIENT2_SURNAME) {
    fields.CLIENT2_UCN = ucnFrom(fields.CLIENT2_DATE_OF_BIRTH, fields.CLIENT2_FORENAME, fields.CLIENT2_SURNAME)
  }
  return { ...claim, fields }
}

export function LegalAidModule() {
  const [state, setState] = useState<SabcState | null>(null)
  const [tab, setTab] = useState<Tab>('bulk')
  const [officeId, setOfficeId] = useState('lon')
  const [area, setArea] = useState<AreaOfLaw>('Civil')
  const [month, setMonth] = useState(previousMonth())
  const [feeQuery, setFeeQuery] = useState('')
  const [matterQuery, setMatterQuery] = useState('')
  const [editing, setEditing] = useState<Claim | null>(null)
  const [outcomeFor, setOutcomeFor] = useState<Submission | null>(null)
  const [notice, setNotice] = useState('')
  const [loadError, setLoadError] = useState('')
  const [showErrorsOnly, setShowErrorsOnly] = useState(false)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const status = params.get('status')
    if (status === 'rejected') setTab('submissions')
    if (status === 'submitted' || status === 'payments') setTab('reporting')
    if (status === 'awaiting') setTab('bulk')
    api<{ mode: 'demo' | 'live' }>('/api/mode').then(data => setLive(data.mode === 'live')).catch(() => {})
    loadState()
      .then(next => {
        setState(next)
        if (params.get('new') === '1') {
          setEditing(blankClaim(next, 'lon', 'Civil', previousMonth(), currentAccess().name || 'Solicitor'))
        }
      })
      .catch(err => setLoadError(err instanceof Error ? err.message : 'Could not load legal aid records.'))
  }, [])

  const actor = () => currentAccess().email || 'solicitor'

  const commit = (next: SabcState) => {
    setState(next)
    void saveState(next).catch(() => setNotice('The change could not be saved.'))
  }

  const batch = useMemo(() => {
    if (!state) return []
    return state.claims.filter(claim => claim.officeId === officeId && claim.area === area && claim.reportingMonth === month)
  }, [state, officeId, area, month])

  const issues = useMemo(() => (state ? validateBatch(batch, state) : []), [state, batch])
  const errors = issues.filter(issue => issue.severity === 'error')
  const warnings = issues.filter(issue => issue.severity === 'warning')
  const included = batch.filter(claim => claim.included)
  const office = officeById(officeId)
  const approved = Boolean(state?.approvals[batchKey(officeId, area, month)])
  const priced = included.reduce((sum, claim) => sum + (estimatePayable(claim).amount || 0), 0)
  const unpriced = included.filter(claim => estimatePayable(claim).amount == null).length
  const starts = state?.matterStarts.filter(row => row.officeId === officeId && row.area === area && row.reportingMonth === month) || []
  const openSubmission = [...(state?.submissions || [])].reverse().find(row => row.officeId === officeId && row.area === area && row.reportingMonth === month)

  if (!state || !office) {
    return <DashboardLayout><div className="text-sm text-gray-500">{loadError || 'Loading legal aid claims…'}</div></DashboardLayout>
  }

  const clearApproval = (draft: SabcState) => {
    const approvals = { ...draft.approvals }
    delete approvals[batchKey(officeId, area, month)]
    return { ...draft, approvals }
  }

  const generate = () => {
    commit(clearApproval({
      ...state,
      claims: state.claims.map(claim => {
        const concluded = claim.fields.WORK_CONCLUDED_DATE || claim.fields.MED_CONCLUDED_DATE || ''
        const matches = claim.officeId === officeId && claim.area === area && (claim.reportingMonth === month || concluded.startsWith(month))
        if (!matches) return claim
        const accepted = state.submissions.some(row => (row.status === 'accepted' || row.status === 'accepted-with-warnings') && row.claimIds.includes(claim.id))
        return { ...claim, reportingMonth: month, included: !accepted }
      }),
    }))
    setNotice(`Collected ${area} claims for ${office.name} in ${monthLabel(month)}.`)
    setTab('bulk')
  }

  const validate = () => {
    setShowErrorsOnly(errors.length > 0)
    setNotice(errors.length ? `${errors.length} error${errors.length === 1 ? '' : 's'} on included claims.` : 'Included claims passed the SaBC checks.')
  }

  const exportFile = (nil = false) => {
    if (nil) {
      const result = nilExport(state, officeId, area, month)
      if (!result.ok) {
        setNotice(result.reasons.join(' '))
        return
      }
      storeExport(result.filename, result.content, [], 0)
      return
    }
    const result = prepareExport(state, officeId, area, month, approved)
    if (!result.ok) {
      setNotice(result.reasons.join(' '))
      return
    }
    storeExport(result.filename, result.content, result.claimIds, result.estimatedPayable || 0)
  }

  const storeExport = (filename: string, content: string, claimIds: string[], reportedValue: number) => {
    const version = state.submissions.filter(row => row.officeId === officeId && row.area === area && row.reportingMonth === month).length + 1
    const submission: Submission = {
      id: `sub-${Date.now()}`,
      officeId,
      area,
      reportingMonth: month,
      filename,
      format: 'csv',
      content,
      exportedAt: new Date().toISOString(),
      exportedBy: actor(),
      version,
      status: 'exported',
      paymentStatus: 'not-submitted',
      claimIds,
      reportedValue,
    }
    commit({ ...state, submissions: [...state.submissions, submission] })
    download(filename, content)
    setNotice(`Exported ${filename}. Sign in to SILAS, open Submit a Bulk Claim, and upload this CSV.`)
  }

  const saveClaim = (claim: Claim) => {
    const prepared = prepareClaim(claim)
    const exists = state.claims.some(row => row.id === prepared.id)
    commit(clearApproval({
      ...state,
      claims: exists
        ? state.claims.map(row => row.id === prepared.id ? prepared : row)
        : [...state.claims, prepared],
    }))
    setEditing(null)
    setNotice(`${prepared.matterRef} saved.`)
  }

  const addClaim = () => {
    setTab('bulk')
    setEditing(blankClaim(state, officeId, area, month, currentAccess().name || 'Solicitor'))
  }

  const addMatterStart = () => {
    if (area === 'Crime') return
    const category = area === 'Mediation' ? 'Mediation' : 'Family'
    if (starts.some(row => row.category === category)) return
    commit({
      ...state,
      matterStarts: [...state.matterStarts, {
        id: `ms-${Date.now()}`,
        officeId,
        area,
        reportingMonth: month,
        category,
        count: 1,
      }],
    })
  }

  const saveOutcome = (submission: Submission) => {
    commit({
      ...state,
      submissions: state.submissions.map(row => row.id === submission.id ? submission : row),
    })
    setOutcomeFor(null)
    setNotice(submission.status === 'rejected'
      ? 'Rejection recorded. Correct the claims and export a new version of the same month.'
      : 'Portal outcome recorded.')
  }

  const queueAmendment = (claim: Claim, reason: string, voidRequested: boolean) => {
    const form = claim.area === 'Crime' ? 'Crime SaBC Amendment' : claim.area === 'Mediation' ? 'Mediation SaBC Amendment' : 'Civil SaBC Amendment'
    const amendment: Amendment = {
      id: `amd-${Date.now()}`,
      claimId: claim.id,
      area: claim.area,
      form,
      reason,
      requestedAt: new Date().toISOString(),
      requestedBy: actor(),
      status: 'draft',
      voidRequested,
    }
    commit({ ...state, amendments: [...state.amendments, amendment] })
    setNotice(`${form} drafted. Email it to PA-ClaimAmend@justice.gov.uk.`)
  }

  const patchAmendment = (id: string, status: Amendment['status']) => {
    commit({ ...state, amendments: state.amendments.map(row => row.id === id ? { ...row, status } : row) })
  }

  const rebill = (amendment: Amendment) => {
    const source = state.claims.find(row => row.id === amendment.claimId)
    if (!source) return
    const [year, monthNumber] = source.reportingMonth.split('-').map(Number)
    const next = new Date(year, monthNumber, 1)
    const reportingMonth = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`
    const copy: Claim = {
      ...source,
      id: `${source.id}-rebill-${Date.now()}`,
      reportingMonth,
      included: true,
      matterRef: `${source.matterRef}-R`,
      fields: {
        ...source.fields,
        WORK_CONCLUDED_DATE: source.area === 'Mediation' ? source.fields.MED_CONCLUDED_DATE : `${reportingMonth}-15`,
        MED_CONCLUDED_DATE: source.area === 'Mediation' ? `${reportingMonth}-15` : source.fields.MED_CONCLUDED_DATE,
      },
    }
    commit({
      ...state,
      claims: [...state.claims, copy],
      amendments: state.amendments.map(row => row.id === amendment.id ? { ...row, status: 'processed' } : row),
    })
    setNotice(`Correction queued for ${monthLabel(reportingMonth)}. It will not be added to the original month.`)
  }

  const visibleBatch = showErrorsOnly
    ? batch.filter(claim => issues.some(issue => issue.claimId === claim.id && issue.severity === 'error'))
    : batch

  return (
    <DashboardLayout>
      <div className="space-y-5">
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 text-sm text-blue-900">
          <div className="flex gap-2">
            <Scale size={16} className="mt-0.5 shrink-0" />
            <div>
              <strong>Submit a Bulk Claim.</strong> NYMO prepares one CSV per office and area of law (Civil, Crime or Mediation).
              The file uses the accepted tags in SaBC User Guide v1.7 Annex A. Upload it in SILAS. There is no direct LAA submission from NYMO.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            ['Awaiting submission', String(state.claims.filter(claim => claim.included && !latestFor(claim.id, state.submissions)).length)],
            ['Included this file', String(included.length)],
            ['Estimated value', unpriced && !priced ? 'Priced by SaBC' : formatCurrency(priced)],
            ['Validation errors', String(errors.length)],
            ['Export', openSubmission ? openSubmission.status : approved ? 'Approved' : 'Not approved'],
          ].map(([label, value]) => (
            <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="text-xs text-gray-500">{label}</div>
              <div className="text-xl font-bold text-gray-900 mt-1">{value}</div>
            </div>
          ))}
        </div>

        <div className="flex border-b border-gray-200 gap-1">
          {([
            ['bulk', 'Bulk claims'],
            ['matters', 'Matters'],
            ['fees', 'Fee codes'],
            ['submissions', 'Submissions'],
            ['reporting', 'Reporting'],
          ] as const).map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)} className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px ${tab === id ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500'}`}>{label}</button>
          ))}
        </div>

        {notice && <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700">{notice}</div>}

        {tab === 'bulk' && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-3 items-end">
              <label className="text-sm text-gray-600">Reporting month
                <input aria-label="Reporting month" type="month" value={month} min="2025-04" onChange={event => setMonth(event.target.value)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2" />
              </label>
              <label className="text-sm text-gray-600">Office
                <select aria-label="Office" value={officeId} onChange={event => setOfficeId(event.target.value)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2">
                  {OFFICES.map(item => <option key={item.id} value={item.id}>{item.name} · {item.account}</option>)}
                </select>
              </label>
              <label className="text-sm text-gray-600">Area of law
                <select aria-label="Area of law" value={area} onChange={event => setArea(event.target.value as AreaOfLaw)} className="mt-1 block border border-gray-200 rounded-lg px-3 py-2">
                  {AREAS.map(item => <option key={item} value={item}>{item}{office.contracts[item] ? '' : ' (no contract)'}</option>)}
                </select>
              </label>
              <div className="flex flex-wrap gap-2 ml-auto">
                <Button size="sm" onClick={addClaim}>New claim</Button>
                <Button variant="outline" size="sm" onClick={generate}>Generate claims</Button>
                <Button variant="outline" size="sm" onClick={validate}>Validate</Button>
                <Button variant="outline" size="sm" onClick={() => setShowErrorsOnly(value => !value)}>{showErrorsOnly ? 'Show all claims' : 'Review'}</Button>
                <Button size="sm" onClick={() => exportFile(false)}><Download size={14} /> Export file</Button>
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-4 text-sm text-gray-600 grid md:grid-cols-2 gap-4">
              <div>
                <div className="font-semibold text-gray-900 mb-1">{office.name} · {area} · {submissionPeriod(month)}</div>
                <div>Schedule {office.schedules[area]}</div>
                <div>Rules {RULES_VERSION}</div>
                <div className="mt-2">{unpriced ? `${unpriced} crime or unpublished fee ${unpriced === 1 ? 'line is' : 'lines are'} priced by SaBC after upload.` : 'Estimate uses the fixed fees printed in the civil and mediation guidance, plus disbursements.'}</div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 mb-1">New matter starts</div>
                {area === 'Crime' ? <div>New matter starts are not reported for crime.</div> : starts.length ? starts.map(row => (
                  <label key={row.id} className="flex items-center gap-2 mb-1">{row.category}
                    <input aria-label={`${row.category} matter starts`} type="number" min={0} value={row.count} className="w-20 border border-gray-200 rounded px-2 py-1" onChange={event => commit({
                      ...state,
                      matterStarts: state.matterStarts.map(item => item.id === row.id ? { ...item, count: Number(event.target.value) } : item),
                    })} />
                  </label>
                )) : <div>No matter starts recorded for this file. <button className="text-navy-700 underline" onClick={addMatterStart}>Record {area === 'Mediation' ? 'mediation' : 'family'} starts</button></div>}
                <button className="text-navy-700 text-xs underline mt-1" onClick={() => download(`NYMO-matter-starts-${office.account}-${area}-${submissionPeriod(month)}.csv`, prepareExport({ ...state, approvals: { ...state.approvals, [batchKey(officeId, area, month)]: { at: '', by: '' } } }, officeId, area, month, true).matterStartSchedule)}>Download matter-start schedule</button>
                <div className="text-xs text-gray-500 mt-1">That schedule is for the firm file. Annex A does not publish a matter-start tag, so it is not placed inside the upload.</div>
              </div>
            </div>

            {!!errors.length && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-800 space-y-1">
                {errors.slice(0, 8).map((issue, index) => <div key={`${issue.claimId}-${issue.field}-${index}`}>{issue.matterRef} · {issue.field}: {issue.message}</div>)}
                {errors.length > 8 && <div>And {errors.length - 8} more.</div>}
              </div>
            )}
            {!!warnings.length && <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">{warnings.length} warning{warnings.length === 1 ? '' : 's'}. SaBC can still accept a file that only has warnings.</div>}

            <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    {['Include', 'Matter', 'Client', 'Fee code', 'Estimate', 'Status', ''].map(heading => <th key={heading} className="text-left px-4 py-3">{heading}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {visibleBatch.map(claim => {
                    const claimErrors = issues.filter(issue => issue.claimId === claim.id && issue.severity === 'error')
                    const estimate = estimatePayable(claim)
                    return (
                      <tr key={claim.id} className="border-t border-gray-100">
                        <td className="px-4 py-3">
                          <input aria-label={`Include ${claim.matterRef}`} type="checkbox" checked={claim.included} onChange={event => commit(clearApproval({
                            ...state,
                            claims: state.claims.map(row => row.id === claim.id ? { ...row, included: event.target.checked } : row),
                          }))} />
                        </td>
                        <td className="px-4 py-3 font-mono text-xs">{claim.matterRef}<div className="text-gray-500 font-sans">{claim.category}</div></td>
                        <td className="px-4 py-3">{clientName(claim)}</td>
                        <td className="px-4 py-3 font-mono text-xs">{claim.feeCode}</td>
                        <td className="px-4 py-3">{estimate.amount == null ? 'SaBC' : formatCurrency(estimate.amount)}</td>
                        <td className="px-4 py-3">{claimErrors.length ? <Badge variant="urgent">{claimErrors.length === 1 ? '1 error' : `${claimErrors.length} errors`}</Badge> : <Badge variant="active">Ready</Badge>}</td>
                        <td className="px-4 py-3 text-right"><button className="text-navy-700 text-xs underline" onClick={() => setEditing(claim)}>Correct</button></td>
                      </tr>
                    )
                  })}
                  {!visibleBatch.length && <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">{showErrorsOnly ? 'No included claims have validation errors.' : 'No claims for this office, area and month. Add a claim, or use Generate claims to collect lines already concluded in this month.'}</td></tr>}
                </tbody>
              </table>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input aria-label="Approve export" type="checkbox" checked={approved} onChange={event => {
                  const approvals = { ...state.approvals }
                  const key = batchKey(officeId, area, month)
                  if (event.target.checked) approvals[key] = { at: new Date().toISOString(), by: actor() }
                  else delete approvals[key]
                  commit({ ...state, approvals })
                }} />
                I have reviewed this file and approve the export
              </label>
              <Button variant="outline" size="sm" onClick={() => exportFile(true)}>Export nil file</Button>
              <div className="text-xs text-gray-500">CSV, UTF-8, dates DD/MM/YYYY, Y or N, one fee code, one office. Compare the first live file with a bulkload spreadsheet export before relying on it.</div>
            </div>

            {openSubmission && (
              <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-3 text-sm">
                <FileText size={16} />
                <div className="flex-1">
                  <div className="font-semibold">{openSubmission.filename} · version {openSubmission.version}</div>
                  <div className="text-gray-500">{openSubmission.status}{openSubmission.laaReference ? ` · ${openSubmission.laaReference}` : ''}</div>
                </div>
                {openSubmission.content && <Button variant="outline" size="sm" onClick={() => download(openSubmission.filename, openSubmission.content)}>Download again</Button>}
                <Button size="sm" onClick={() => setOutcomeFor(openSubmission)}>Record portal outcome</Button>
              </div>
            )}

            <details className="bg-white border border-gray-200 rounded-xl p-4 text-sm text-gray-600">
              <summary className="font-semibold text-gray-900 cursor-pointer">Upload through SILAS</summary>
              <ol className="list-decimal ml-5 mt-2 space-y-1">
                <li>Export the CSV from this screen.</li>
                <li>Sign in to SILAS. A firm administrator must already have assigned Submit a Bulk Claim.</li>
                <li>Open Submit a Bulk Claim and upload the file. The service is available from 7:00 to 21:30.</li>
                <li>Read the validation and pricing result, then record it here.</li>
                <li>A rejected file can be corrected and exported again. An accepted file is amended through PA-ClaimAmend@justice.gov.uk.</li>
              </ol>
            </details>
          </div>
        )}

        {tab === 'matters' && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
            <div className="p-4"><input aria-label="Search matters" value={matterQuery} onChange={event => setMatterQuery(event.target.value)} placeholder="Search client, matter or fee code" className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-full max-w-sm" /></div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>{['Matter', 'Office', 'Area', 'Month', 'Fee code', 'Solicitor', 'Latest result', ''].map(heading => <th key={heading} className="text-left px-4 py-3">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {!state.claims.length && <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No legal aid claims yet. Add one from Bulk claims.</td></tr>}
                {state.claims.filter(claim => {
                  const haystack = `${claim.matterRef} ${clientName(claim)} ${claim.feeCode}`.toLowerCase()
                  return haystack.includes(matterQuery.toLowerCase())
                }).map(claim => {
                  const result = latestFor(claim.id, state.submissions)
                  return (
                    <tr key={claim.id} className="border-t border-gray-100">
                      <td className="px-4 py-3"><div className="font-medium">{clientName(claim)}</div><div className="font-mono text-xs text-gray-500">{claim.matterRef}</div></td>
                      <td className="px-4 py-3">{officeById(claim.officeId)?.account}</td>
                      <td className="px-4 py-3">{claim.area}</td>
                      <td className="px-4 py-3">{submissionPeriod(claim.reportingMonth)}</td>
                      <td className="px-4 py-3 font-mono text-xs">{claim.feeCode}{claim.feeCodeOverridden ? ' · reviewed' : ''}</td>
                      <td className="px-4 py-3">{claim.solicitor}</td>
                      <td className="px-4 py-3">{result ? <Badge variant={result.status === 'rejected' ? 'urgent' : result.status === 'exported' ? 'draft' : 'active'}>{result.status}</Badge> : <Badge variant="pending">Not exported</Badge>}</td>
                      <td className="px-4 py-3 text-right"><button className="text-navy-700 text-xs underline" onClick={() => { setOfficeId(claim.officeId); setArea(claim.area); setMonth(claim.reportingMonth); setEditing(claim) }}>Open</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'fees' && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
            <div className="p-4 text-sm text-gray-600">
              <input aria-label="Search fee codes" value={feeQuery} onChange={event => setFeeQuery(event.target.value)} placeholder="Search fee code or category" className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-full max-w-sm" />
              <div className="mt-2 text-xs">Configurable table. Prices shown here are the fixed fees printed in the October 2026 reporting guidance. Crime lower standard fees are priced by SaBC.</div>
            </div>
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>{['Code', 'Area', 'Category', 'Description', 'Published fee', 'Stage'].map(heading => <th key={heading} className="text-left px-4 py-3">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {FEE_RULES.filter(rule => `${rule.code} ${rule.description} ${rule.category}`.toLowerCase().includes(feeQuery.toLowerCase())).map(rule => (
                  <tr key={rule.code} className="border-t border-gray-100">
                    <td className="px-4 py-3 font-mono font-semibold">{rule.code}</td>
                    <td className="px-4 py-3">{rule.area}</td>
                    <td className="px-4 py-3">{rule.category}</td>
                    <td className="px-4 py-3">{rule.description}</td>
                    <td className="px-4 py-3">{rule.mediation ? formatCurrency(rule.mediation.single) : rule.fees ? formatCurrency(rule.fees[rule.fees.length - 1].london) : 'SaBC'}</td>
                    <td className="px-4 py-3 font-mono text-xs">{rule.stageValue || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'submissions' && (
          <div className="space-y-3">
            {state.submissions.map(submission => (
              <div key={submission.id} className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap gap-3 items-center text-sm">
                <div className="flex-1">
                  <div className="font-semibold">{monthLabel(submission.reportingMonth)} · {officeById(submission.officeId)?.name} · {submission.area}</div>
                  <div className="text-gray-500">{submission.filename} · v{submission.version} · exported {submission.exportedAt.slice(0, 10)} by {submission.exportedBy}</div>
                  <div className="text-gray-500">{submission.laaReference || 'No LAA reference yet'}{submission.portalErrors ? ` · ${submission.portalErrors}` : ''}</div>
                </div>
                <div className="font-semibold">{submission.calculatedValue != null ? formatCurrency(submission.calculatedValue) : submission.reportedValue != null ? formatCurrency(submission.reportedValue) : '—'}</div>
                <Badge variant={submission.status === 'rejected' ? 'urgent' : submission.paymentStatus === 'paid' || submission.paymentStatus === 'reconciled' ? 'active' : 'pending'}>{submission.status}</Badge>
                <Badge variant="default">{submission.paymentStatus}</Badge>
                {submission.content && <Button variant="outline" size="sm" onClick={() => download(submission.filename, submission.content)}>Download</Button>}
                <Button size="sm" onClick={() => setOutcomeFor(submission)}>Record outcome</Button>
              </div>
            ))}
            <div className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="font-semibold mb-2">Amendments</div>
              {!state.amendments.length && <div className="text-sm text-gray-500">No amendment requests. Open a matter on an accepted submission and prepare a correction.</div>}
              {state.amendments.map(amendment => {
                const claim = state.claims.find(row => row.id === amendment.claimId)
                return (
                  <div key={amendment.id} className="border-t border-gray-100 py-3 text-sm flex flex-wrap gap-2 items-center">
                    <div className="flex-1">
                      <div className="font-medium">{amendment.form} · {claim?.matterRef}</div>
                      <div className="text-gray-500">{amendment.reason}{amendment.voidRequested ? ' · void requested' : ''}</div>
                    </div>
                    <Badge variant={amendment.status === 'processed' ? 'active' : 'pending'}>{amendment.status}</Badge>
                    {amendment.status === 'draft' && <Button size="sm" variant="outline" onClick={() => patchAmendment(amendment.id, 'sent')}>Mark sent</Button>}
                    {amendment.voidRequested && amendment.status !== 'processed' && <Button size="sm" onClick={() => rebill(amendment)}>LAA voided — rebill next month</Button>}
                  </div>
                )
              })}
            </div>
            <Button variant="outline" size="sm" onClick={() => { void resetState().then(next => { setState(next); setNotice(live ? 'Legal aid records cleared.' : 'Demonstration data restored.') }).catch(() => setNotice('Legal aid records could not be reset.')) }}>{live ? 'Clear legal aid records' : 'Reset demonstration data'}</Button>
          </div>
        )}

        {tab === 'reporting' && <Reporting state={state} />}
      </div>

      {editing && <ClaimEditor claim={editing} onClose={() => setEditing(null)} onSave={saveClaim} onAmend={queueAmendment} accepted={['accepted', 'accepted-with-warnings'].includes(latestFor(editing.id, state.submissions)?.status || '')} />}
      {outcomeFor && <OutcomeEditor submission={outcomeFor} onClose={() => setOutcomeFor(null)} onSave={saveOutcome} />}
    </DashboardLayout>
  )
}

function Reporting({ state }: { state: SabcState }) {
  const months = Array.from(new Set(state.submissions.map(row => row.reportingMonth))).sort()
  const rejectedClaims = state.submissions.filter(row => row.status === 'rejected').reduce((sum, row) => sum + row.claimIds.length, 0)
  const outstanding = state.submissions
    .filter(row => row.paymentStatus === 'awaiting' || row.paymentStatus === 'part-paid')
    .reduce((sum, row) => sum + (row.calculatedValue ?? row.reportedValue ?? 0), 0)
  const submitted = state.submissions
    .filter(row => row.status === 'accepted' || row.status === 'accepted-with-warnings')
    .reduce((sum, row) => sum + (row.calculatedValue ?? row.reportedValue ?? 0), 0)
  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-3 gap-3">
        <div className="bg-white border border-gray-200 rounded-xl p-4"><div className="text-xs text-gray-500">Accepted claim value</div><div className="text-2xl font-bold">{formatCurrency(submitted)}</div></div>
        <div className="bg-white border border-gray-200 rounded-xl p-4"><div className="text-xs text-gray-500">Rejected claim lines</div><div className="text-2xl font-bold">{rejectedClaims}</div></div>
        <div className="bg-white border border-gray-200 rounded-xl p-4"><div className="text-xs text-gray-500">Outstanding payments</div><div className="text-2xl font-bold">{formatCurrency(outstanding)}</div></div>
      </div>
      <div className="bg-white border border-gray-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500"><tr>{['Month', 'Office', 'Area', 'Claims', 'Reported', 'Calculated', 'Outcome', 'Payment'].map(heading => <th key={heading} className="text-left px-4 py-3">{heading}</th>)}</tr></thead>
          <tbody>
            {months.flatMap(month => state.submissions.filter(row => row.reportingMonth === month)).map(row => (
              <tr key={row.id} className="border-t border-gray-100">
                <td className="px-4 py-3">{monthLabel(row.reportingMonth)}</td>
                <td className="px-4 py-3">{officeById(row.officeId)?.name}</td>
                <td className="px-4 py-3">{row.area}</td>
                <td className="px-4 py-3">{row.claimIds.length}</td>
                <td className="px-4 py-3">{row.reportedValue != null ? formatCurrency(row.reportedValue) : '—'}</td>
                <td className="px-4 py-3">{row.calculatedValue != null ? formatCurrency(row.calculatedValue) : '—'}</td>
                <td className="px-4 py-3">{row.status}</td>
                <td className="px-4 py-3">{row.paymentStatus}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ClaimEditor({ claim, onClose, onSave, onAmend, accepted }: {
  claim: Claim
  onClose: () => void
  onSave: (claim: Claim) => void
  onAmend: (claim: Claim, reason: string, voidRequested: boolean) => void
  accepted: boolean
}) {
  const [draft, setDraft] = useState(claim)
  const [reason, setReason] = useState('Correct the fee code and costs after the LAA outcome.')
  const [voidRequested, setVoidRequested] = useState(accepted)
  const setField = (tag: string, value: string) => setDraft(current => ({ ...current, fields: { ...current.fields, [tag]: value } }))
  const applySuggestion = () => {
    const rule = suggestFee({
      area: draft.area,
      category: draft.category,
      matterType1: draft.fields.matterType?.split(':')[0],
      policeStation: draft.category.toLowerCase().includes('investigation'),
    })
    if (!rule) return
    setDraft(current => ({
      ...current,
      feeCode: rule.code,
      feeCodeOverridden: true,
      fields: { ...current.fields, FEE_CODE: rule.code, ...(rule.stageField && rule.stageValue ? { [rule.stageField]: rule.stageValue } : {}), ...(rule.standardFeeCategory ? { STANDARD_FEE_CAT: rule.standardFeeCategory } : {}) },
    }))
  }
  return (
    <Modal open onClose={onClose} title={`${claim.matterRef}`} size="xl">
      <div className="p-6 space-y-4 max-h-[75vh] overflow-auto">
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          <label>Category<input aria-label="Category" value={draft.category} onChange={event => setDraft({ ...draft, category: event.target.value })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2" /></label>
          <label>Fee code
            <select aria-label="Fee code" value={draft.feeCode} onChange={event => {
              const rule = feeRule(event.target.value)
              setDraft({
                ...draft,
                feeCode: event.target.value,
                feeCodeOverridden: true,
                fields: {
                  ...draft.fields,
                  FEE_CODE: event.target.value,
                  ...(rule?.stageField && rule.stageValue ? { [rule.stageField]: rule.stageValue } : {}),
                  ...(rule?.standardFeeCategory ? { STANDARD_FEE_CAT: rule.standardFeeCategory } : {}),
                },
              })
            }} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2">
              {!feesForArea(draft.area).some(rule => rule.code === draft.feeCode) && <option value={draft.feeCode}>{draft.feeCode} (not in table)</option>}
              {feesForArea(draft.area).map(rule => <option key={rule.code} value={rule.code}>{rule.code} — {rule.description}</option>)}
            </select>
          </label>
          <label>Office account override<input aria-label="Office account override" value={draft.accountOverride || ''} onChange={event => setDraft({ ...draft, accountOverride: event.target.value || undefined })} placeholder={officeById(draft.officeId)?.account} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2" /></label>
        </div>
        <Button variant="outline" size="sm" onClick={applySuggestion}>Suggest fee code</Button>
        <div className="grid md:grid-cols-3 gap-3 text-sm">
          {EDIT_FIELDS[draft.area].map(tag => (
            <label key={tag} className="text-xs text-gray-500">{tag}
              <input aria-label={tag} value={draft.fields[tag] || ''} onChange={event => setField(tag, event.target.value)} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900" />
            </label>
          ))}
        </div>
        {accepted && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm space-y-2">
            <div>This line is on an accepted submission. Correcting it here does not change SaBC. Request a void, then rebill it in a later month.</div>
            <textarea aria-label="Amendment reason" value={reason} onChange={event => setReason(event.target.value)} className="w-full border border-amber-200 rounded-lg px-3 py-2" />
            <label className="flex items-center gap-2"><input type="checkbox" checked={voidRequested} onChange={event => setVoidRequested(event.target.checked)} /> Request that the LAA void the original line</label>
          </div>
        )}
        <div className="flex justify-end gap-2">
          {accepted && <Button variant="outline" onClick={() => onAmend(draft, reason, voidRequested)}>Save amendment request</Button>}
          <Button onClick={() => onSave(draft)}>Save claim</Button>
        </div>
      </div>
    </Modal>
  )
}

function OutcomeEditor({ submission, onClose, onSave }: { submission: Submission; onClose: () => void; onSave: (submission: Submission) => void }) {
  const [draft, setDraft] = useState(submission)
  return (
    <Modal open onClose={onClose} title="Record SaBC outcome" size="lg">
      <div className="p-6 grid md:grid-cols-2 gap-3 text-sm">
        <label>Outcome
          <select aria-label="Submission outcome" value={draft.status} onChange={event => setDraft({ ...draft, status: event.target.value as SubmissionStatus })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2">
            <option value="exported">Exported, not uploaded</option>
            <option value="accepted">Accepted</option>
            <option value="accepted-with-warnings">Accepted with warnings</option>
            <option value="rejected">Rejected</option>
          </select>
        </label>
        <label>Submission date<input aria-label="Submission date" type="date" value={draft.submittedAt || ''} onChange={event => setDraft({ ...draft, submittedAt: event.target.value })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2" /></label>
        <label>LAA reference<input aria-label="LAA reference" value={draft.laaReference || ''} onChange={event => setDraft({ ...draft, laaReference: event.target.value })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2" /></label>
        <label>Calculated value<input aria-label="Calculated value" type="number" value={draft.calculatedValue ?? ''} onChange={event => setDraft({ ...draft, calculatedValue: event.target.value === '' ? undefined : Number(event.target.value) })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2" /></label>
        <label>Payment
          <select aria-label="Payment status" value={draft.paymentStatus} onChange={event => setDraft({ ...draft, paymentStatus: event.target.value as Submission['paymentStatus'] })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2">
            {['not-submitted', 'awaiting', 'part-paid', 'paid', 'reconciled'].map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label className="md:col-span-2">Errors from SaBC<textarea aria-label="Portal errors" value={draft.portalErrors || ''} onChange={event => setDraft({ ...draft, portalErrors: event.target.value })} className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2" /></label>
        <div className="md:col-span-2 flex justify-end"><Button onClick={() => onSave(draft)}><CheckCircle size={14} /> Save outcome</Button></div>
      </div>
    </Modal>
  )
}
