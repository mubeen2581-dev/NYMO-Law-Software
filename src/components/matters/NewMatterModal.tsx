'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { PRACTICE_AREAS, STAFF } from '@/data/mockMatters'

const TYPES = ['Purchase – Residential', 'Sale – Residential', 'Commercial Lease', 'Divorce – Contested', 'Estate Administration', 'Commercial Litigation']

export function NewMatterModal({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (draft: { client: string; matterType: string; practiceArea: string; responsible: string; conflict: 'Cleared' | 'Pending' | 'Conflict found'; description: string }) => void
}) {
  const [client, setClient] = useState('')
  const [matterType, setMatterType] = useState(TYPES[0])
  const [practiceArea, setPracticeArea] = useState<string>(PRACTICE_AREAS[0])
  const [responsible, setResponsible] = useState(STAFF[0])
  const [conflict, setConflict] = useState<'Cleared' | 'Pending' | 'Conflict found'>('Pending')
  const [description, setDescription] = useState('')

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="bg-white w-full max-w-lg rounded-md border border-[#E2E8F0] shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] bg-[#0F172A] text-white rounded-t-md">
          <h2 className="text-[15px] font-semibold">New matter</h2>
          <button aria-label="Close new matter" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="p-4 grid grid-cols-2 gap-3 text-[13px]">
          <label className="col-span-2 block">
            <span className="text-[12px] text-slate-500">Client</span>
            <input aria-label="Client" value={client} onChange={e => setClient(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2" placeholder="Client name" />
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Matter type</span>
            <select aria-label="Matter type" value={matterType} onChange={e => setMatterType(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Practice area</span>
            <select aria-label="Practice area" value={practiceArea} onChange={e => setPracticeArea(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {PRACTICE_AREAS.map(a => <option key={a}>{a}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Person responsible</span>
            <select aria-label="Person responsible" value={responsible} onChange={e => setResponsible(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {STAFF.map(s => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Conflict check</span>
            <select aria-label="Conflict check" value={conflict} onChange={e => setConflict(e.target.value as typeof conflict)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              <option>Pending</option>
              <option>Cleared</option>
              <option>Conflict found</option>
            </select>
          </label>
          <label className="col-span-2 block">
            <span className="text-[12px] text-slate-500">Description</span>
            <input aria-label="Description" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2" placeholder="Short matter description" />
          </label>
          {conflict === 'Conflict found' && (
            <p className="col-span-2 text-[12px] text-red-700 bg-red-50 border border-red-100 rounded px-2 py-1.5">A conflict was recorded. The matter can still be opened and will show that status on the file.</p>
          )}
        </div>
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#E2E8F0]">
          <button onClick={onClose} className="h-8 px-3 rounded border border-[#E2E8F0] text-[13px]">Cancel</button>
          <button
            disabled={!client.trim()}
            onClick={() => onCreate({
              client: client.trim(),
              matterType,
              practiceArea,
              responsible,
              conflict,
              description: description.trim() || `${client.trim()} – ${matterType}`,
            })}
            className="h-8 px-3 rounded bg-[#2563EB] text-white text-[13px] font-semibold disabled:opacity-40"
          >
            Open matter
          </button>
        </div>
      </div>
    </div>
  )
}
