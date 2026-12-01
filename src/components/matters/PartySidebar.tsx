'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { LegalMatter, Party } from '@/data/mockMatters'

const ROLES: Party['role'][] = ['Client', 'Other Side', 'Other Side Solicitor', 'Court / Registry']

export function PartySidebar({ matter, onOpenParty }: { matter: LegalMatter; onOpenParty: (party: Party) => void }) {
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
                <div className="text-[13px] text-[#0F172A] font-medium">{p.name}</div>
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
        {open['Critical Dates'] && matter.criticalDates.map(d => (
          <div key={d.id} className="px-3 py-1.5 flex items-center justify-between">
            <span className="text-[12px] text-slate-600">{d.label}</span>
            <span className="text-[12px] font-medium text-gray-800">{formatShort(d.date)}</span>
          </div>
        ))}
      </section>
      <section className="border-t border-[#E2E8F0]">
        <button onClick={() => toggle('Matter Info')} className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 hover:bg-[#F8FAFC]">
          Matter Info
          <ChevronDown size={12} className={open['Matter Info'] ? '' : '-rotate-90'} />
        </button>
        {open['Matter Info'] && matter.info.map(row => (
          <div key={row.label} className="px-3 py-1.5">
            <div className="text-[11px] text-slate-400">{row.label}</div>
            <div className="text-[13px] text-gray-800">{row.value}</div>
          </div>
        ))}
        <div className="px-3 py-2">
          <span className={`text-[11px] px-2 py-0.5 rounded-full ${matter.conflict === 'Cleared' ? 'bg-emerald-50 text-emerald-700' : matter.conflict === 'Pending' ? 'bg-amber-50 text-amber-800' : 'bg-red-50 text-red-700'}`}>
            Conflict {matter.conflict}
          </span>
        </div>
      </section>
    </aside>
  )
}

function formatShort(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
