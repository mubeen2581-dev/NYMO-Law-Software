'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import {
  FUNDING_TYPES,
  initials,
  MATTER_STATUSES,
  mockMatters,
  nextDeadline,
  nextMatterNumber,
  openingTasksFor,
  PRACTICE_AREAS,
  propertyOf,
  STAFF,
  type CorrCategory,
  type CorrespondenceItem,
  type FundingType,
  type LegalMatter,
  type MatterStatus,
  type Party,
} from '@/data/mockMatters'
import { currentAccess, type Access } from '@/lib/access'
import { isLiveData } from '@/lib/dataMode'
import { TopNavbar } from './TopNavbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { MatterRibbon } from './MatterRibbon'
import { PartySidebar } from './PartySidebar'
import { CorrespondenceTable } from './CorrespondenceTable'
import { AccountingSummary } from './AccountingSummary'
import { TimeEntryModal } from './TimeEntryModal'
import { NewMatterModal } from './NewMatterModal'
import { fieldSpecs, matterFields, partyRoles, templatesFor as documentsFor } from '@/data/practiceTemplates'
import {
  ActivityPanel, CriticalDatesPanel, DocumentPreview, EmailPanel, IntegrationsPanel, LegalAidPanel, MatterAiDialog, MatterOverview, WorkflowPanel, doneChecks, inboxOf,
} from './MatterPanels'
import type { ActivityEvent } from '@/data/mockMatters'

type ListTab = 'All Matters' | 'My Matters'
type StatusFilter = 'All' | 'Not closed' | 'Archived' | MatterStatus | `stage:${string}`
type DateRange = 'All dates' | 'Last 30 days' | 'This quarter' | 'This year'
type SortKey = 'matterNo' | 'client' | 'lastActivity' | 'deadline' | 'responsible'
type WorkspaceTab = 'overview' | 'workflow' | 'details' | 'email' | 'accounting' | 'calendar' | 'legal-aid' | 'integrations' | 'activity'

const DATE_RANGES: DateRange[] = ['All dates', 'Last 30 days', 'This quarter', 'This year']
const PAGE_SIZES = [25, 50, 100] as const

const statusClass: Record<MatterStatus, string> = {
  'Open': 'bg-slate-100 text-[#0F172A]',
  'In Progress': 'bg-[#EFF6FF] text-[#0F172A]',
  'On Hold': 'bg-amber-50 text-amber-800',
  'Awaiting Client': 'bg-[#FFF1E4] text-[#C56A12]',
  'Awaiting Third Party': 'bg-[#FFF1E4] text-[#C56A12]',
  'Closed': 'bg-slate-100 text-slate-500',
}

export function CasesApp() {
  const [matters, setMatters] = useState<LegalMatter[]>(() => (isLiveData() ? [] : mockMatters))
  const [activeId, setActiveId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [listTab, setListTab] = useState<ListTab>('All Matters')
  const [area, setArea] = useState('All')
  const [staff, setStaff] = useState('All')
  const [status, setStatus] = useState<StatusFilter>('All')
  const [funding, setFunding] = useState<'All' | FundingType>('All')
  const [dateRange, setDateRange] = useState<DateRange>('All dates')
  const [sortKey, setSortKey] = useState<SortKey>('lastActivity')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<(typeof PAGE_SIZES)[number]>(25)
  const [selected, setSelected] = useState<string[]>([])
  const [access, setAccess] = useState<Access | null>(null)
  const [tab, setTab] = useState<WorkspaceTab>('overview')
  const [corrFilter, setCorrFilter] = useState<'All' | CorrCategory>('All')
  const [corrSearch, setCorrSearch] = useState('')
  const [checked, setChecked] = useState<string[]>([])
  const [preview, setPreview] = useState<CorrespondenceItem | null>(null)
  const [party, setParty] = useState<Party | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [showTime, setShowTime] = useState(false)
  const [ledger, setLedger] = useState<'time' | 'invoices' | 'trust'>('time')
  const [toast, setToast] = useState('')
  const [showAi, setShowAi] = useState(false)
  const [emailDraft, setEmailDraft] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const matter = params.get('matter')
    if (matter && matters.some(m => m.id === matter)) {
      setActiveId(matter)
      setTab('overview')
    }
    if (params.get('new') === '1') setShowNew(true)
    const fee = params.get('fee')
    if (fee && (STAFF as readonly string[]).includes(fee)) setStaff(fee)
    const areaParam = params.get('area')
    if (areaParam && (PRACTICE_AREAS as readonly string[]).includes(areaParam)) setArea(areaParam)
    if (params.get('open') === '1') setStatus('Not closed')
    if (params.get('approval') === '1') setStatus('stage:Waiting for Draft Approval')
    const user = currentAccess()
    setAccess(user)
    if (!user.firmWide) setListTab('My Matters')
  }, [])

  const active = matters.find(m => m.id === activeId) ?? null

  const rows = useMemo(() => {
    const filtered = matters.filter(m => {
      if (status === 'Archived') {
        if (!m.archived) return false
      } else if (m.archived) return false
      if (listTab === 'My Matters' && access && m.responsible !== access.name) return false
      if (status === 'Not closed' && m.status === 'Closed') return false
      if (status.startsWith('stage:') && m.stage !== status.slice(6)) return false
      if (status !== 'All' && status !== 'Not closed' && status !== 'Archived' && !status.startsWith('stage:') && m.status !== status) return false
      if (area !== 'All' && m.practiceArea !== area) return false
      if (staff !== 'All' && m.responsible !== staff) return false
      if (funding !== 'All' && m.funding !== funding) return false
      if (!inDateRange(m.lastActivity, dateRange)) return false
      const q = query.trim().toLowerCase()
      if (!q) return true
      return `${m.matterNo} ${m.client} ${m.description} ${m.matterType} ${propertyOf(m)} ${m.responsible}`.toLowerCase().includes(q)
    })
    const dir = sortDir === 'asc' ? 1 : -1
    return filtered.sort((a, b) => {
      const av = sortValue(a, sortKey)
      const bv = sortValue(b, sortKey)
      return av < bv ? -1 * dir : av > bv ? 1 * dir : 0
    })
  }, [matters, listTab, access, status, area, staff, funding, dateRange, query, sortKey, sortDir])

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize)
  const canBulk = Boolean(access?.createMatter || access?.firmWide)

  function flash(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2800)
  }

  function patch(id: string, partial: Partial<LegalMatter>) {
    setMatters(prev => prev.map(m => m.id === id ? { ...m, ...partial } : m))
  }

  function openMatter(id: string) {
    setActiveId(id)
    setTab('overview')
    setPreview(null)
    setChecked([])
    setCorrSearch('')
  }

  function onRibbon(action: string) {
    if (!active) return
    if (action === 'time' || action === 'fee' || action === 'invoice') {
      if (active.conflict !== 'Cleared') {
        flash('Time recording and billing stay blocked until the conflict check is cleared.')
        return
      }
    }
    if (action === 'time' || action === 'fee') {
      setShowTime(true)
      return
    }
    if (action === 'invoice') {
      setTab('accounting')
      setLedger('invoices')
      return
    }
    if (action === 'ai') {
      setShowAi(true)
      return
    }
    if (action === 'email') {
      setTab('email')
      setEmailDraft('')
      return
    }
    if (action === 'share') {
      flash(`Share link copied for ${active.matterNo}.`)
      return
    }
    const kind = action === 'email' ? 'email' : action === 'folder' ? 'folder' : action === 'precedent' ? 'docx' : 'docx'
    const category = action === 'email' ? 'Emails' : action === 'precedent' ? 'Precedents' : 'Documents'
    const subject = action === 'email' ? 'New email' : action === 'folder' ? 'New folder' : action === 'precedent' ? 'New precedent' : 'New document'
    const item: CorrespondenceItem = {
      id: `doc-${Date.now()}`,
      kind,
      category,
      date: new Date().toISOString().slice(0, 10),
      subject,
      author: 'Sarah Johnson',
      status: 'Draft',
    }
    patch(active.id, {
      correspondence: [item, ...active.correspondence],
      lastActivity: item.date,
      activity: [event(active, actorName(), 'Document', `${subject} added`), ...(active.activity ?? [])],
    })
    setTab('details')
    setPreview(item)
    flash(`${subject} added to ${active.matterNo}.`)
  }

  function actorName() {
    return access?.name || 'Sarah Johnson'
  }

  function event(matter: LegalMatter, actor: string, kind: ActivityEvent['kind'], detail: string): ActivityEvent {
    return { id: `act-${Date.now()}`, at: new Date().toISOString().slice(0, 16).replace('T', ' '), actor, kind, detail: `${matter.matterNo} · ${detail}` }
  }

  return (
    <div className="h-screen flex bg-[#F8FAFC] text-gray-800 overflow-hidden" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
      <TopNavbar
        query={query}
        onQuery={setQuery}
        onCreate={() => setShowNew(true)}
        matterTitle={active ? `${active.matterNo} ${active.client}, ${active.description}` : undefined}
      />
      {toast && <div className="px-4 py-1.5 text-[12px] bg-[#EFF6FF] text-[#0F172A] border-b border-[#BFDBFE]">{toast}</div>}

      {!active ? (
          <MatterList
          rows={pageRows}
          total={rows.length}
          tab={listTab}
          onTab={tabName => { setListTab(tabName); setPage(1); setSelected([]) }}
          area={area}
          onArea={value => { setArea(value); setPage(1) }}
          staff={staff}
          onStaff={value => { setStaff(value); setPage(1) }}
          status={status}
          onStatus={value => { setStatus(value); setPage(1) }}
          funding={funding}
          onFunding={value => { setFunding(value); setPage(1) }}
          dateRange={dateRange}
          onDateRange={value => { setDateRange(value); setPage(1) }}
          sortKey={sortKey}
          sortDir={sortDir}
          onSort={key => {
            setSortDir(sortKey === key && sortDir === 'asc' ? 'desc' : 'asc')
            setSortKey(key)
          }}
          page={safePage}
          pageCount={pageCount}
          pageSize={pageSize}
          onPage={setPage}
          onPageSize={size => { setPageSize(size); setPage(1) }}
          selected={selected}
          canBulk={canBulk}
          onToggle={id => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
          onTogglePage={ids => setSelected(prev => ids.every(id => prev.includes(id)) ? prev.filter(id => !ids.includes(id)) : prev.concat(ids.filter(id => !prev.includes(id))))}
          onAssign={name => {
            setMatters(prev => prev.map(m => selected.includes(m.id) ? { ...m, responsible: name } : m))
            flash(`${selected.length} matter${selected.length === 1 ? '' : 's'} assigned to ${name}.`)
            setSelected([])
          }}
          onStatusChange={next => {
            setMatters(prev => prev.map(m => selected.includes(m.id) ? { ...m, status: next } : m))
            flash(`${selected.length} matter${selected.length === 1 ? '' : 's'} set to ${next}.`)
            setSelected([])
          }}
          onExport={() => exportMatters(selected.length ? rows.filter(m => selected.includes(m.id)) : rows)}
          onArchive={() => {
            setMatters(prev => prev.map(m => selected.includes(m.id) ? { ...m, archived: true } : m))
            flash(`${selected.length} matter${selected.length === 1 ? '' : 's'} archived.`)
            setSelected([])
          }}
          onOpen={openMatter}
          onNew={() => setShowNew(true)}
        />
      ) : (
        <div className="flex-1 min-h-0 flex flex-col">
          <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-3 h-10 flex items-center gap-3">
            <button onClick={() => setActiveId(null)} className="flex items-center gap-1 text-[12px] text-[#0F172A] hover:underline">
              <ChevronLeft size={14} /> Matters
            </button>
            <span className="text-slate-300">/</span>
            <span className="text-[13px] font-semibold text-[#0F172A]">{active.matterNo}</span>
            <span className="text-[13px] text-slate-700 truncate">{active.client}</span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#EFF6FF] text-[#0F172A]">{active.matterType}</span>
            <span className={`ml-auto text-[11px] px-2 py-0.5 rounded-full font-medium ${statusClass[active.status]}`}>{active.status}</span>
          </div>
          <MatterRibbon onAction={onRibbon} />
          <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-2 flex overflow-x-auto">
            {workspaceTabs(active).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-3 py-2 text-[13px] border-b-2 -mb-px whitespace-nowrap ${tab === id ? 'border-[#0F172A] text-[#0F172A] font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 min-h-0 flex">
            {tab === 'overview' && <MatterOverview matter={active} onOpenTab={id => setTab(id as WorkspaceTab)} />}
            {tab === 'workflow' && (
              <WorkflowPanel
                matter={active}
                onToggle={(id, on) => {
                  const current = doneChecks(active)
                  const checks = on ? current.concat(id) : current.filter(item => item !== id)
                  patch(active.id, { checks, activity: [event(active, actorName(), 'Update', on ? `Checklist completed · ${id}` : `Checklist reopened · ${id}`), ...(active.activity ?? [])] })
                }}
              />
            )}
            {tab === 'details' && (
              <>
                <PartySidebar
                  key={active.id}
                  matter={active}
                  onOpenParty={setParty}
                  onInfo={(label, value) => {
                    const current = matterFields(active)
                    const info = current.some(row => row.label === label)
                      ? current.map(row => row.label === label ? { ...row, value } : row)
                      : [...current, { label, value }]
                    patch(active.id, { info, activity: [event(active, actorName(), 'Update', `${label} updated`), ...(active.activity ?? [])] })
                  }}
                  onDate={(id, date, label) => {
                    const exists = active.criticalDates.some(row => row.id === id)
                    const criticalDates = exists
                      ? active.criticalDates.map(row => row.id === id ? { ...row, date } : row)
                      : [...active.criticalDates, { id: `${active.id}-${Date.now()}`, label, date, owner: active.responsible, reminder: '2 days before' }]
                    patch(active.id, { criticalDates, activity: [event(active, actorName(), 'Update', `${label} set to ${date}`), ...(active.activity ?? [])] })
                  }}
                  onTeam={name => {
                    const team = active.team ?? []
                    patch(active.id, { team: team.includes(name) ? team.filter(item => item !== name) : [...team, name] })
                  }}
                  onConflict={() => {
                    const duplicate = matters.some(row => row.id !== active.id && row.client.toLowerCase() === active.client.toLowerCase())
                    const result = duplicate ? 'Conflict found' as const : 'Cleared' as const
                    patch(active.id, { conflict: result, conflictBy: actorName(), conflictAt: new Date().toISOString().slice(0, 10), activity: [event(active, actorName(), 'Approval', `Conflict search ${result.toLowerCase()}`), ...(active.activity ?? [])] })
                    flash(result === 'Cleared' ? 'Conflict check cleared. Billing is now available.' : 'A possible conflict was found. Billing stays blocked.')
                  }}
                />
                <CorrespondenceTable
                  items={active.correspondence}
                  filter={corrFilter}
                  onFilter={setCorrFilter}
                  search={corrSearch}
                  onSearch={setCorrSearch}
                  selected={preview?.id ?? null}
                  checked={checked}
                  onToggle={id => setChecked(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])}
                  onToggleAll={ids => setChecked(ids)}
                  onOpen={setPreview}
                />
                {preview && (
                  <DocumentPreview
                    key={preview.id}
                    matter={active}
                    item={preview}
                    actor={actorName()}
                    onClose={() => setPreview(null)}
                    onEmail={item => { setEmailDraft(item.subject); setTab('email') }}
                    onSave={(next, note) => {
                      const saved = { ...next, versions: [{ id: `v-${Date.now()}`, date: new Date().toISOString().slice(0, 10), author: actorName(), note }, ...(next.versions ?? [])] }
                      patch(active.id, {
                        correspondence: active.correspondence.map(row => row.id === saved.id ? saved : row),
                        activity: [event(active, actorName(), 'Document', `${note} · ${saved.subject}`), ...(active.activity ?? [])],
                      })
                      setPreview(saved)
                      flash(`${saved.subject} saved.`)
                    }}
                  />
                )}
              </>
            )}
            {tab === 'email' && (
              <EmailPanel
                matter={active}
                actor={actorName()}
                draftSubject={emailDraft}
                onSend={(mail, file) => {
                  const emails = [mail, ...inboxOf(active).filter(row => row.id !== mail.id)]
                  const correspondence = file ? [{
                    id: `doc-${Date.now()}`,
                    kind: 'email' as const,
                    category: 'Emails' as const,
                    date: mail.date,
                    subject: mail.subject,
                    author: mail.from,
                    status: 'Sent',
                    body: mail.body,
                  }, ...active.correspondence] : active.correspondence
                  patch(active.id, {
                    emails,
                    correspondence,
                    activity: [event(active, actorName(), 'Correspondence', file ? `Email sent and filed · ${mail.subject}` : `Email sent · ${mail.subject}`), ...(active.activity ?? [])],
                  })
                  flash(file ? 'Email sent and filed on the matter.' : 'Email sent.')
                }}
              />
            )}
            {tab === 'accounting' && (
              <AccountingSummary matter={active} tab={ledger} onTab={setLedger} onRecord={() => {
                if (active.conflict !== 'Cleared') {
                  flash('Time recording stays blocked until the conflict check is cleared.')
                  return
                }
                setShowTime(true)
              }} />
            )}
            {tab === 'calendar' && (
              <CriticalDatesPanel
                matter={active}
                onAdd={(label, date, owner, reminder) => {
                  patch(active.id, {
                    criticalDates: [...active.criticalDates, { id: `date-${Date.now()}`, label, date, owner, reminder }],
                    activity: [event(active, actorName(), 'Update', `Date added · ${label} ${date}`), ...(active.activity ?? [])],
                  })
                  flash(`${label} added.`)
                }}
              />
            )}
            {tab === 'legal-aid' && <LegalAidPanel matter={active} />}
            {tab === 'integrations' && <IntegrationsPanel matter={active} />}
            {tab === 'activity' && <ActivityPanel matter={active} />}
          </div>
        </div>
      )}

      {showAi && active && (
        <MatterAiDialog
          matter={active}
          onClose={() => setShowAi(false)}
          onApply={(title, body) => {
            const item: CorrespondenceItem = {
              id: `doc-${Date.now()}`,
              kind: 'note',
              category: 'Notes',
              date: new Date().toISOString().slice(0, 10),
              subject: title,
              author: actorName(),
              status: 'Draft',
              body,
            }
            patch(active.id, {
              correspondence: [item, ...active.correspondence],
              activity: [event(active, actorName(), 'Document', `Matter AI · ${title}`), ...(active.activity ?? [])],
            })
            setShowAi(false)
            setTab('details')
            setPreview(item)
            flash(`${title} saved on ${active.matterNo}.`)
          }}
        />
      )}
      {party && active && (
        <PartyDrawer key={party.id}
          party={party}
          onClose={() => setParty(null)}
          onSave={next => {
            patch(active.id, { parties: active.parties.map(p => p.id === next.id ? next : p) })
            setParty(null)
            flash(`${next.role} updated.`)
          }}
        />
      )}
      {showNew && (
        <NewMatterModal
          numbers={matters.map(row => row.matterNo)}
          clients={matters.map(row => row.client)}
          actor={actorName()}
          onClose={() => setShowNew(false)}
          onCreate={draft => {
            const id = `new-${Date.now()}`
            const today = new Date().toISOString().slice(0, 10)
            const opening = openingTasksFor(draft.practiceArea, draft.funding)
            const roles = partyRoles(draft.practiceArea, draft.matterType)
            const matter: LegalMatter = {
              id,
              matterNo: nextMatterNumber(matters.map(row => row.matterNo), draft.responsible),
              client: draft.client.name,
              description: draft.description,
              matterType: draft.matterType,
              practiceArea: draft.practiceArea,
              status: 'Open',
              stage: 'Opening',
              funding: draft.funding,
              archived: false,
              responsible: draft.responsible,
              team: [],
              state: 'England',
              lastActivity: today,
              conflict: draft.conflict,
              conflictBy: draft.conflictBy,
              conflictAt: draft.conflictAt,
              openingTasks: opening,
              checks: [],
              unbilledDisbursements: 0,
              parties: [
                { id: `${id}-c`, role: 'Client', name: draft.client.name, detail: roles.client, email: draft.client.email, phone: draft.client.phone },
                { id: `${id}-o`, role: 'Other Side', name: '', detail: roles.other, email: '', phone: '' },
                { id: `${id}-s`, role: 'Other Side Solicitor', name: '', detail: roles.solicitor, email: '', phone: '' },
                { id: `${id}-r`, role: 'Court / Registry', name: '', detail: roles.court, email: '', phone: '' },
              ],
              criticalDates: [],
              info: fieldSpecs(draft.practiceArea, draft.matterType).map(field => ({
                label: field.label,
                value: field.label === 'Case type' ? draft.matterType : '',
              })),
              correspondence: documentsFor(draft.practiceArea, draft.matterType).map((subject, index) => ({
                id: `${id}-t${index}`,
                kind: 'docx' as const,
                category: 'Precedents' as const,
                date: today,
                subject,
                author: draft.responsible,
                status: 'Template',
                folder: 'Templates',
              })),
              timeEntries: [],
              invoices: [],
              trust: [],
              activity: [{ id: `${id}-a`, at: today, actor: actorName(), kind: 'Update', detail: `${draft.client.name} file opened` }],
            }
            setMatters(prev => [matter, ...prev])
            setShowNew(false)
            setQuery('')
            openMatter(id)
            flash(`${matter.matterNo} opened${matter.conflict === 'Cleared' ? '' : '. Billing is blocked until the conflict check is cleared'}.`)
          }}
        />
      )}
      {showTime && active && (
        <TimeEntryModal
          matterNo={active.matterNo}
          onClose={() => setShowTime(false)}
          onSave={entry => {
            if (active.conflict !== 'Cleared') {
              flash('Time recording stays blocked until the conflict check is cleared.')
              return
            }
            patch(active.id, {
              timeEntries: [{
                id: `time-${Date.now()}`,
                date: new Date().toISOString().slice(0, 10),
                author: 'Sarah Johnson',
                billed: false,
                ...entry,
              }, ...active.timeEntries],
              lastActivity: new Date().toISOString().slice(0, 10),
            })
            setShowTime(false)
            setTab('accounting')
            setLedger('time')
            flash(`Time recorded on ${active.matterNo}.`)
          }}
        />
      )}
      </div>
    </div>
  )
}

function workspaceTabs(matter: LegalMatter): [WorkspaceTab, string][] {
  const tabs: [WorkspaceTab, string][] = [
    ['overview', 'Overview'],
    ['details', 'Details & Correspondence'],
    ['workflow', 'Workflow & Checklist'],
    ['accounting', 'Accounting'],
    ['calendar', 'Calendar & Tasks'],
  ]
  if (matter.practiceArea === 'Conveyancing') tabs.push(['integrations', 'Integrations'])
  if (matter.funding !== 'Private') tabs.push(['legal-aid', 'Legal Aid'])
  tabs.push(['email', 'Email'], ['activity', 'Activity'])
  return tabs
}

function inDateRange(iso: string, range: DateRange) {
  if (range === 'All dates') return true
  if (range === 'Last 30 days') return iso >= '2026-11-02'
  if (range === 'This quarter') return iso >= '2026-10-01' && iso <= '2026-12-31'
  return iso >= '2026-01-01' && iso <= '2026-12-31'
}

function sortValue(m: LegalMatter, key: SortKey) {
  if (key === 'matterNo') return m.matterNo.toLowerCase()
  if (key === 'client') return m.client.toLowerCase()
  if (key === 'responsible') return m.responsible.toLowerCase()
  if (key === 'deadline') return nextDeadline(m)?.date ?? '9999-99-99'
  return m.lastActivity
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`
}

function exportMatters(list: LegalMatter[]) {
  const header = ['Matter No', 'Client', 'Description', 'Property', 'Type', 'Status', 'Stage', 'Funding', 'Responsible', 'Last Activity', 'Next Deadline']
  const lines = list.map(m => {
    const due = nextDeadline(m)
    return [m.matterNo, m.client, m.description, propertyOf(m), m.matterType, m.status, m.stage, m.funding, m.responsible, m.lastActivity, due ? `${due.label} ${due.date}` : ''].map(csvCell).join(',')
  })
  const blob = new Blob([[header.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'nymo-matters.csv'
  link.click()
  URL.revokeObjectURL(url)
}

function MatterList({
  rows, total, tab, onTab, area, onArea, staff, onStaff, status, onStatus, funding, onFunding, dateRange, onDateRange,
  sortKey, sortDir, onSort, page, pageCount, pageSize, onPage, onPageSize, selected, canBulk, onToggle, onTogglePage,
  onAssign, onStatusChange, onExport, onArchive, onOpen, onNew,
}: {
  rows: LegalMatter[]
  total: number
  tab: ListTab
  onTab: (tab: ListTab) => void
  area: string
  onArea: (v: string) => void
  staff: string
  onStaff: (v: string) => void
  status: StatusFilter
  onStatus: (v: StatusFilter) => void
  funding: 'All' | FundingType
  onFunding: (v: 'All' | FundingType) => void
  dateRange: DateRange
  onDateRange: (v: DateRange) => void
  sortKey: SortKey
  sortDir: 'asc' | 'desc'
  onSort: (key: SortKey) => void
  page: number
  pageCount: number
  pageSize: number
  onPage: (page: number) => void
  onPageSize: (size: (typeof PAGE_SIZES)[number]) => void
  selected: string[]
  canBulk: boolean
  onToggle: (id: string) => void
  onTogglePage: (ids: string[]) => void
  onAssign: (name: string) => void
  onStatusChange: (status: MatterStatus) => void
  onExport: () => void
  onArchive: () => void
  onOpen: (id: string) => void
  onNew: () => void
}) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)
  const pageIds = rows.map(m => m.id)
  const columns: { label: string; key?: SortKey }[] = [
    { label: 'Matter No.', key: 'matterNo' },
    { label: 'Client Name', key: 'client' },
    { label: 'Matter Description' },
    { label: 'Matter Type' },
    { label: 'Status' },
    { label: 'Next Deadline', key: 'deadline' },
    { label: 'Person Responsible', key: 'responsible' },
    { label: 'Last Activity', key: 'lastActivity' },
  ]
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-3 py-2 flex flex-wrap items-end gap-2">
        <button onClick={onNew} className="h-8 px-3 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold">
          + New Matter
        </button>
        <div className="flex rounded border border-[#E2E8F0] overflow-hidden">
          {(['All Matters', 'My Matters'] as const).map(name => (
            <button key={name} onClick={() => onTab(name)} className={`px-2.5 h-8 text-[12px] ${tab === name ? 'bg-[#0F172A] text-white' : 'bg-white text-slate-600 hover:bg-[#F8FAFC]'}`}>
              {name}
            </button>
          ))}
        </div>
        <FilterSelect label="Practice area" value={area} onChange={onArea}>
          <option value="All">All practice areas</option>
          {PRACTICE_AREAS.map(item => <option key={item} value={item}>{item}</option>)}
        </FilterSelect>
        <FilterSelect label="Responsible solicitor" value={staff} onChange={onStaff}>
          <option value="All">All solicitors</option>
          {STAFF.map(item => <option key={item} value={item}>{item}</option>)}
        </FilterSelect>
        <FilterSelect label="Status" value={status} onChange={value => onStatus(value as StatusFilter)}>
          <option value="All">All statuses</option>
          <option value="Not closed">Open matters</option>
          {MATTER_STATUSES.map(item => <option key={item} value={item}>{item}</option>)}
          <option value="stage:Property Inspection">Property Inspection</option>
          <option value="stage:Waiting for Draft Approval">Waiting for Draft Approval</option>
          <option value="Archived">Archived</option>
        </FilterSelect>
        <FilterSelect label="Funding" value={funding} onChange={value => onFunding(value as 'All' | FundingType)}>
          <option value="All">All funding</option>
          {FUNDING_TYPES.map(item => <option key={item} value={item}>{item}</option>)}
        </FilterSelect>
        <FilterSelect label="Date range" value={dateRange} onChange={value => onDateRange(value as DateRange)}>
          {DATE_RANGES.map(item => <option key={item} value={item}>{item}</option>)}
        </FilterSelect>
        <span className="ml-auto text-[12px] text-slate-500 pb-1">{total} matching</span>
        {canBulk && <button onClick={onExport} className="h-8 px-2 mb-px rounded border border-[#E2E8F0] bg-white text-[12px]">Export list</button>}
      </div>
      {canBulk && selected.length > 0 && (
        <div className="shrink-0 bg-[#F8FAFC] border-b border-[#E2E8F0] px-3 py-1.5 flex flex-wrap items-center gap-2 text-[12px]">
          <span className="text-slate-600">{selected.length} selected</span>
          <select aria-label="Assign solicitor" defaultValue="" onChange={e => { if (e.target.value) { onAssign(e.target.value); e.target.value = '' } }} className="h-7 border border-[#E2E8F0] rounded px-2 bg-white">
            <option value="">Assign solicitor</option>
            {STAFF.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
          <select aria-label="Change status" defaultValue="" onChange={e => { if (e.target.value) { onStatusChange(e.target.value as MatterStatus); e.target.value = '' } }} className="h-7 border border-[#E2E8F0] rounded px-2 bg-white">
            <option value="">Change status</option>
            {MATTER_STATUSES.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
          <button onClick={onExport} className="h-7 px-2 rounded border border-[#E2E8F0] bg-white">Export</button>
          <button onClick={onArchive} className="h-7 px-2 rounded border border-[#E2E8F0] bg-white">Archive</button>
        </div>
      )}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[13px] bg-white">
          <thead className="sticky top-0 bg-[#F8FAFC] text-left text-[11px] uppercase tracking-wide text-slate-500">
            <tr className="border-b border-[#E2E8F0]">
              {canBulk && (
                <th className="px-3 py-2 w-8">
                  <input aria-label="Select page" type="checkbox" checked={pageIds.length > 0 && pageIds.every(id => selected.includes(id))} onChange={() => onTogglePage(pageIds)} />
                </th>
              )}
              {columns.map(col => (
                <th key={col.label} className="px-3 py-2 font-medium whitespace-nowrap">
                  {col.key ? (
                    <button onClick={() => onSort(col.key!)} className="uppercase tracking-wide hover:text-[#0F172A]">
                      {col.label}{sortKey === col.key ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ''}
                    </button>
                  ) : col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(m => {
              const due = nextDeadline(m)
              return (
                <tr key={m.id} onClick={() => onOpen(m.id)} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer">
                  {canBulk && (
                    <td className="px-3 py-1.5" onClick={e => e.stopPropagation()}>
                      <input aria-label={`Select ${m.matterNo}`} type="checkbox" checked={selected.includes(m.id)} onChange={() => onToggle(m.id)} />
                    </td>
                  )}
                  <td className="px-3 py-1.5 font-medium text-[#0F172A] whitespace-nowrap">{m.matterNo}</td>
                  <td className="px-3 py-1.5 whitespace-nowrap">{m.client}</td>
                  <td className="px-3 py-1.5 max-w-[280px] truncate">{m.description}</td>
                  <td className="px-3 py-1.5 whitespace-nowrap text-slate-600">{m.matterType}</td>
                  <td className="px-3 py-1.5">
                    <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${statusClass[m.status]}`}>{m.status}</span>
                    {m.stage && <div className="text-[10px] text-slate-500 mt-0.5 whitespace-nowrap">{m.stage}</div>}
                  </td>
                  <td className={`px-3 py-1.5 whitespace-nowrap text-[12px] ${due?.overdue ? 'text-red-600 font-medium' : 'text-slate-600'}`}>
                    {due ? `${due.label} · ${due.date}` : '—'}
                  </td>
                  <td className="px-3 py-1.5">
                    <span title={m.responsible} className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-[11px] font-semibold text-[#0F172A]">
                      {initials(m.responsible)}
                    </span>
                  </td>
                  <td className="px-3 py-1.5 text-slate-500 whitespace-nowrap">{m.lastActivity}</td>
                </tr>
              )
            })}
            {rows.length === 0 && (
              <tr><td colSpan={canBulk ? 9 : 8} className="px-3 py-12 text-center text-slate-400">No matters match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="shrink-0 bg-white border-t border-[#E2E8F0] px-3 h-10 flex items-center gap-3 text-[12px] text-slate-600">
        <span>Showing {from}–{to} of {total}</span>
        <label className="flex items-center gap-1">
          Per page
          <select aria-label="Matters per page" value={pageSize} onChange={e => onPageSize(Number(e.target.value) as (typeof PAGE_SIZES)[number])} className="h-7 border border-[#E2E8F0] rounded px-1 bg-white">
            {PAGE_SIZES.map(size => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
        <div className="ml-auto flex items-center gap-1">
          <button disabled={page <= 1} onClick={() => onPage(page - 1)} className="h-7 px-2 rounded border border-[#E2E8F0] disabled:opacity-40">Previous</button>
          <span>{page} / {pageCount}</span>
          <button disabled={page >= pageCount} onClick={() => onPage(page + 1)} className="h-7 px-2 rounded border border-[#E2E8F0] disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  )
}

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <label className="text-[11px] text-slate-500">
      {label}
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className="mt-0.5 block h-8 border border-[#E2E8F0] rounded px-2 text-[12px] bg-white text-gray-800">
        {children}
      </select>
    </label>
  )
}

function PartyDrawer({ party, onClose, onSave }: { party: Party; onClose: () => void; onSave: (p: Party) => void }) {
  const [draft, setDraft] = useState(party)
  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex justify-end" onClick={onClose}>
      <div className="w-full max-w-sm h-full bg-white border-l border-[#E2E8F0] shadow-xl p-4" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-semibold text-[#0F172A]">{party.role}</h2>
          <button aria-label="Close party" onClick={onClose}><X size={16} /></button>
        </div>
        <label className="block text-[12px] text-slate-500 mb-2">Name
          <input aria-label="Party name" value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px] text-gray-800" />
        </label>
        <label className="block text-[12px] text-slate-500 mb-2">Detail
          <input aria-label="Party detail" value={draft.detail} onChange={e => setDraft({ ...draft, detail: e.target.value })} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px] text-gray-800" />
        </label>
        <label className="block text-[12px] text-slate-500 mb-2">Email
          <input aria-label="Party email" value={draft.email} onChange={e => setDraft({ ...draft, email: e.target.value })} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px] text-gray-800" />
        </label>
        <label className="block text-[12px] text-slate-500 mb-4">Phone
          <input aria-label="Party phone" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px] text-gray-800" />
        </label>
        <button onClick={() => onSave(draft)} className="h-8 px-3 rounded bg-[#2563EB] text-white text-[13px] font-semibold">Save</button>
      </div>
    </div>
  )
}
