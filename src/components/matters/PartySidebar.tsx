'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { STAFF, type LegalMatter, type Party } from '@/data/mockMatters'
import { fieldSpecs, matterDates, matterFields } from '@/data/practiceTemplates'

const ROLES: Party['role'][] = ['Client', 'Other Side', 'Other Side Solicitor', 'Court / Registry']

export function PartySidebar({
  matter,
  onOpenParty,
  onInfo,
  onDate,
  onConflict,
  onTeam,
}: {
  matter: LegalMatter
  onOpenParty: (party: Party) => void
  onInfo?: (label: string, value: string) => void
  onDate?: (id: string, date: string, label: string) => void
  onConflict?: () => void
  onTeam?: (name: string) => void
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({
    Client: true,
    'Other Side': true,
    'Other Side Solicitor': true,
    'Court / Registry': false,
    'Critical Dates': true,
    'Matter Info': true,
  })

  function toggle(key: string) {
    setOpen(prev => ({ ...prev, [key]: !prev[key] }))
  }

  return (
    <aside className="w-[26%] min-w-[240px] max-w-[360px] border-r border-[#E2E8F0] bg-white overflow-auto">
      <div className="px-3 py-2 text-[11px] font-semibold tracking-wide text-slate-400">DETAILS</div>
      {ROLES.map(role => {
        const people = matter.parties.filter(p => p.role === role)
        return (
          <section key={role} className="border-t border-[#E2E8F0]">
            <button onClick={() => toggle(role)} className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:bg-[#F8FAFC]">
              {role}
              <ChevronDown size={12} className={open[role] ? '' : '-rotate-90'} />
            </button>
            {open[role] && people.map(p => (
              <button key={p.id} onClick={() => onOpenParty(p)} className="w-full text-left px-3 py-1.5 hover:bg-[#F8FAFC]">
                <div className="text-[11px] text-slate-400">{p.detail}</div>
                <div className="text-[13px] text-[#0F172A] font-medium">{p.name || 'Add details'}</div>
              </button>
            ))}
          </section>
        )
      })}
      <section className="border-t border-[#E2E8F0]">
        <button onClick={() => toggle('Critical Dates')} className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:bg-[#F8FAFC]">
          Critical Dates
          <ChevronDown size={12} className={open['Critical Dates'] ? '' : '-rotate-90'} />
        </button>
        {open['Critical Dates'] && matterDates(matter).map(d => (
          <div key={d.id} className="px-3 py-1.5 flex items-center justify-between gap-2">
            <span className="text-[12px] text-slate-600">{d.label}</span>
            {onDate ? (
              <input aria-label={d.label} type="date" defaultValue={d.date} onBlur={e => { if (e.target.value && e.target.value !== d.date) onDate(d.id, e.target.value, d.label) }} className="h-7 border border-[#E2E8F0] rounded px-1 text-[12px]" />
            ) : (
              <span className="text-[12px] font-medium text-gray-800">{d.date ? formatShort(d.date) : 'To complete'}</span>
            )}
          </div>
        ))}
      </section>
      <section className="border-t border-[#E2E8F0]">
        <button onClick={() => toggle('Matter Info')} className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:bg-[#F8FAFC]">
          Matter Info
          <ChevronDown size={12} className={open['Matter Info'] ? '' : '-rotate-90'} />
        </button>
        {open['Matter Info'] && matterFields(matter).map(row => {
          const spec = fieldSpecs(matter.practiceArea, matter.matterType).find(field => field.label === row.label)
          return (
            <label key={row.label} className="block px-3 py-1.5">
              <span className="text-[11px] text-slate-400">{row.label}</span>
              {onInfo && spec?.kind === 'select' ? (
                <select aria-label={row.label} defaultValue={row.value} onChange={e => { if (e.target.value !== row.value) onInfo(row.label, e.target.value) }} className="mt-0.5 w-full h-7 border border-[#E2E8F0] rounded px-2 text-[13px] text-gray-800">
                  {!row.value && <option value="">To complete</option>}
                  {spec.options?.map(option => <option key={option}>{option}</option>)}
                </select>
              ) : onInfo ? (
                <input aria-label={row.label} defaultValue={row.value} placeholder="To complete" onBlur={e => { if (e.target.value !== row.value) onInfo(row.label, e.target.value) }} className="mt-0.5 w-full h-7 border border-[#E2E8F0] rounded px-2 text-[13px] text-gray-800" />
              ) : (
                <div className="text-[13px] text-gray-800">{row.value || 'To complete'}</div>
              )}
            </label>
          )
        })}
        {open['Matter Info'] && onTeam && (
          <div className="px-3 py-1.5">
            <div className="text-[11px] text-slate-400">Also assigned</div>
            <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1">
              {STAFF.filter(name => name !== matter.responsible).map(name => (
                <label key={name} className="flex items-center gap-1 text-[11px] text-slate-700">
                  <input type="checkbox" checked={matter.team?.includes(name) ?? false} onChange={() => onTeam(name)} />
                  {name}
                </label>
              ))}
            </div>
          </div>
        )}
        <div className="px-3 py-2">
          <span className={`text-[11px] px-2 py-0.5 rounded-full ${matter.conflict === 'Cleared' ? 'bg-emerald-50 text-emerald-700' : matter.conflict === 'Pending' ? 'bg-amber-50 text-amber-800' : 'bg-red-50 text-red-700'}`}>
            Conflict {matter.conflict}
          </span>
          {matter.conflictBy && <p className="text-[11px] text-slate-500 mt-1">Recorded by {matter.conflictBy}{matter.conflictAt ? ` on ${matter.conflictAt}` : ''}</p>}
          {onConflict && matter.conflict === 'Pending' && (
            <button onClick={onConflict} className="mt-1 text-[11px] text-[#2563EB] hover:underline">Run conflict search</button>
          )}
        </div>
      </section>
    </aside>
  )
}

function formatShort(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
