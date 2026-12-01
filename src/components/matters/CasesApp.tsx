'use client'

import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, X } from 'lucide-react'
import {
  initials,
  mockMatters,
  PRACTICE_AREAS,
  STAFF,
  type CorrCategory,
  type CorrespondenceItem,
  type LegalMatter,
  type MatterStatus,
  type Party,
} from '@/data/mockMatters'
import { TopNavbar } from './TopNavbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { MatterRibbon } from './MatterRibbon'
import { PartySidebar } from './PartySidebar'
import { CorrespondenceTable } from './CorrespondenceTable'
import { AccountingSummary } from './AccountingSummary'
import { TimeEntryModal } from './TimeEntryModal'
import { NewMatterModal } from './NewMatterModal'

type ListFilter = 'All Matters' | 'Open' | 'Waiting for Draft Approval' | 'Closed'
type WorkspaceTab = 'details' | 'accounting' | 'calendar'

const LIST_FILTERS: ListFilter[] = ['All Matters', 'Open', 'Waiting for Draft Approval', 'Closed']

const statusClass: Record<MatterStatus, string> = {
  'In Progress': 'bg-[#EFF6FF] text-[#0F172A]',
  'Waiting for Draft Approval': 'bg-[#FFF1E4] text-[#C56A12]',
  'Closed': 'bg-slate-100 text-slate-500',
  'Property Inspection': 'bg-amber-50 text-amber-800',
}

export function CasesApp() {
  const [matters, setMatters] = useState<LegalMatter[]>(mockMatters)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [listFilter, setListFilter] = useState<ListFilter>('All Matters')
  const [area, setArea] = useState('All')
  const [staff, setStaff] = useState('All')
  const [tab, setTab] = useState<WorkspaceTab>('details')
  const [corrFilter, setCorrFilter] = useState<'All' | CorrCategory>('All')
  const [corrSearch, setCorrSearch] = useState('')
  const [checked, setChecked] = useState<string[]>([])
  const [preview, setPreview] = useState<CorrespondenceItem | null>(null)
  const [party, setParty] = useState<Party | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [showTime, setShowTime] = useState(false)
  const [ledger, setLedger] = useState<'time' | 'invoices' | 'trust'>('time')
  const [toast, setToast] = useState('')
  const [calTask, setCalTask] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const matter = params.get('matter')
    if (matter && mockMatters.some(m => m.id === matter)) {
      setActiveId(matter)
      setTab('details')
    }
    if (params.get('new') === '1') setShowNew(true)
  }, [])

  const active = matters.find(m => m.id === activeId) ?? null

  const rows = useMemo(() => {
    return matters.filter(m => {
      if (listFilter === 'Open' && (m.status === 'Closed')) return false
      if (listFilter === 'Waiting for Draft Approval' && m.status !== 'Waiting for Draft Approval') return false
      if (listFilter === 'Closed' && m.status !== 'Closed') return false
      if (area !== 'All' && m.practiceArea !== area) return false
      if (staff !== 'All' && m.responsible !== staff) return false
      const q = query.trim().toLowerCase()
      if (!q) return true
      return `${m.matterNo} ${m.client} ${m.description} ${m.matterType} ${m.responsible}`.toLowerCase().includes(q)
    })
  }, [matters, listFilter, area, staff, query])

  function flash(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2800)
  }

  function patch(id: string, partial: Partial<LegalMatter>) {
    setMatters(prev => prev.map(m => m.id === id ? { ...m, ...partial } : m))
  }

  function openMatter(id: string) {
    setActiveId(id)
    setTab('details')
    setPreview(null)
    setChecked([])
    setCorrSearch('')
  }

  function onRibbon(action: string) {
    if (!active) return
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
      flash(`Matter AI summary: ${active.client} · ${active.matterType} · ${active.status}. ${active.info[0]?.value ?? ''}`)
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
    patch(active.id, { correspondence: [item, ...active.correspondence], lastActivity: item.date })
    setTab('details')
    setPreview(item)
    flash(`${subject} added to ${active.matterNo}.`)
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
          rows={rows}
          filter={listFilter}
          onFilter={setListFilter}
          area={area}
          onArea={setArea}
          staff={staff}
          onStaff={setStaff}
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
          <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-2 flex">
            {([['details', 'Details & Correspondence'], ['accounting', 'Accounting'], ['calendar', 'Calendar & Tasks']] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-3 py-2 text-[13px] border-b-2 -mb-px ${tab === id ? 'border-[#0F172A] text-[#0F172A] font-semibold' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex-1 min-h-0 flex">
            {tab === 'details' && (
              <>
                <PartySidebar matter={active} onOpenParty={setParty} />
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
                  <aside className="w-[280px] shrink-0 border-l border-[#E2E8F0] bg-white flex flex-col">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-[#E2E8F0]">
                      <div className="text-[11px] font-semibold tracking-wide text-slate-400">PREVIEW</div>
                      <button aria-label="Close preview" onClick={() => setPreview(null)}><X size={14} /></button>
                    </div>
                    <div className="p-3 text-[13px]">
                      <div className="text-[11px] uppercase text-slate-400">{preview.kind} · {preview.category}</div>
                      <h3 className="font-semibold text-[#0F172A] mt-1">{preview.subject}</h3>
                      <p className="text-[12px] text-slate-600 mt-3">Filed by {preview.author} on {preview.date}. Status: {preview.status}.</p>
                      <p className="text-[12px] text-slate-600 mt-2">This is the matter copy stored against {active.matterNo}. Open it from the desktop app to edit the file.</p>
                    </div>
                  </aside>
                )}
              </>
            )}
            {tab === 'accounting' && (
              <AccountingSummary matter={active} tab={ledger} onTab={setLedger} onRecord={() => setShowTime(true)} />
            )}
            {tab === 'calendar' && (
              <div className="flex-1 overflow-auto p-4 grid grid-cols-2 gap-3 content-start">
                <section className="bg-white border border-[#E2E8F0] rounded-md">
                  <div className="px-3 py-2 text-[12px] font-semibold text-[#0F172A] border-b border-[#E2E8F0]">Critical dates</div>
                  {active.criticalDates.map(d => (
                    <div key={d.id} className="px-3 py-2 flex justify-between text-[13px] border-b border-[#E2E8F0] last:border-0">
                      <span>{d.label}</span>
                      <span className="text-slate-500">{d.date}</span>
                    </div>
                  ))}
                </section>
                <section className="bg-white border border-[#E2E8F0] rounded-md p-3">
                  <div className="text-[12px] font-semibold text-[#0F172A] mb-2">Add a task</div>
                  <input aria-label="Task" value={calTask} onChange={e => setCalTask(e.target.value)} placeholder="Call client about exchange" className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px]" />
                  <button
                    disabled={!calTask.trim()}
                    onClick={() => { flash(`Task added to ${active.matterNo}: ${calTask.trim()}`); setCalTask('') }}
                    className="mt-2 h-8 px-3 rounded bg-[#2563EB] text-white text-[12px] font-semibold disabled:opacity-40"
                  >
                    Save task
                  </button>
                </section>
              </div>
            )}
          </div>
        </div>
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
          onClose={() => setShowNew(false)}
          onCreate={draft => {
            const n = matters.length + 1
            const id = `new-${Date.now()}`
            const matter: LegalMatter = {
              id,
              matterNo: `NY/${String(n).padStart(3, '0')}/26`,
              client: draft.client,
              description: draft.description,
              matterType: draft.matterType,
              practiceArea: draft.practiceArea as LegalMatter['practiceArea'],
              status: 'In Progress',
              responsible: draft.responsible,
              state: 'England',
              lastActivity: new Date().toISOString().slice(0, 10),
              conflict: draft.conflict,
              unbilledDisbursements: 0,
              parties: [
                { id: `${id}-c`, role: 'Client', name: draft.client, detail: 'Client', email: '', phone: '' },
                { id: `${id}-o`, role: 'Other Side', name: '—', detail: 'Other side', email: '', phone: '' },
                { id: `${id}-s`, role: 'Other Side Solicitor', name: '—', detail: 'Solicitor', email: '', phone: '' },
                { id: `${id}-r`, role: 'Court / Registry', name: '—', detail: 'Registry', email: '', phone: '' },
              ],
              criticalDates: [],
              info: [{ label: 'File review', value: draft.conflict === 'Cleared' ? 'Checks complete' : 'Open for more information' }],
              correspondence: [],
              timeEntries: [],
              invoices: [],
              trust: [],
            }
            setMatters(prev => [matter, ...prev])
            setShowNew(false)
            setQuery('')
            openMatter(id)
            flash(`${matter.matterNo} opened.`)
          }}
        />
      )}
      {showTime && active && (
        <TimeEntryModal
          matterNo={active.matterNo}
          onClose={() => setShowTime(false)}
          onSave={entry => {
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

function MatterList({
  rows, filter, onFilter, area, onArea, staff, onStaff, onOpen, onNew,
}: {
  rows: LegalMatter[]
  filter: ListFilter
  onFilter: (f: ListFilter) => void
  area: string
  onArea: (v: string) => void
  staff: string
  onStaff: (v: string) => void
  onOpen: (id: string) => void
  onNew: () => void
}) {
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="shrink-0 bg-white border-b border-[#E2E8F0] px-3 py-2 flex flex-wrap items-center gap-2">
        <button onClick={onNew} className="h-8 px-3 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold">
          + New Matter
        </button>
        <div className="flex rounded border border-[#E2E8F0] overflow-hidden">
          {LIST_FILTERS.map(f => (
            <button key={f} onClick={() => onFilter(f)} className={`px-2.5 h-8 text-[12px] ${filter === f ? 'bg-[#0F172A] text-white' : 'bg-white text-slate-600 hover:bg-[#F8FAFC]'}`}>
              {f}
            </button>
          ))}
        </div>
        <select aria-label="Practice area" value={area} onChange={e => onArea(e.target.value)} className="h-8 border border-[#E2E8F0] rounded px-2 text-[12px] bg-white">
          <option>All</option>
          {PRACTICE_AREAS.map(a => <option key={a}>{a}</option>)}
        </select>
        <select aria-label="Staff" value={staff} onChange={e => onStaff(e.target.value)} className="h-8 border border-[#E2E8F0] rounded px-2 text-[12px] bg-white">
          <option>All</option>
          {STAFF.map(s => <option key={s}>{s}</option>)}
        </select>
        <span className="ml-auto text-[12px] text-slate-500">{rows.length} matters</span>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[13px] bg-white">
          <thead className="sticky top-0 bg-[#F8FAFC] text-left text-[11px] uppercase tracking-wide text-slate-500">
            <tr className="border-b border-[#E2E8F0]">
              {['Matter No.', 'Client Name', 'Matter Description', 'Matter Type', 'Status', 'Person Responsible', 'Last Activity'].map(h => (
                <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(m => (
              <tr key={m.id} onClick={() => onOpen(m.id)} className="border-b border-[#E2E8F0] hover:bg-[#F8FAFC] cursor-pointer">
                <td className="px-3 py-1.5 font-medium text-[#0F172A] whitespace-nowrap">
                  <button className="hover:underline" onClick={() => onOpen(m.id)}>{m.matterNo}</button>
                </td>
                <td className="px-3 py-1.5 whitespace-nowrap">{m.client}</td>
                <td className="px-3 py-1.5 max-w-[320px] truncate">{m.description}</td>
                <td className="px-3 py-1.5 whitespace-nowrap text-slate-600">{m.matterType}</td>
                <td className="px-3 py-1.5">
                  <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap ${statusClass[m.status]}`}>{m.status}</span>
                </td>
                <td className="px-3 py-1.5">
                  <span title={m.responsible} className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-slate-100 text-[11px] font-semibold text-[#0F172A]">
                    {initials(m.responsible)}
                  </span>
                </td>
                <td className="px-3 py-1.5 text-slate-500 whitespace-nowrap">{m.lastActivity}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-3 py-12 text-center text-slate-400">No matters match these filters.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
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
