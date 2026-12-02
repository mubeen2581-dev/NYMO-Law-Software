'use client'

import { useState } from 'react'
import { FileText, Folder, Mail, StickyNote } from 'lucide-react'
import type { CorrCategory, CorrespondenceItem, DocKind } from '@/data/mockMatters'

const FILTERS: Array<'All' | CorrCategory> = ['All', 'Documents', 'Emails', 'Precedents', 'Notes']

const iconFor: Record<DocKind, { Icon: typeof FileText; className: string; label: string }> = {
  docx: { Icon: FileText, className: 'text-blue-600', label: 'DOCX' },
  pdf: { Icon: FileText, className: 'text-red-600', label: 'PDF' },
  email: { Icon: Mail, className: 'text-sky-600', label: 'Email' },
  folder: { Icon: Folder, className: 'text-amber-500', label: 'Folder' },
  note: { Icon: StickyNote, className: 'text-slate-500', label: 'Note' },
}

export function CorrespondenceTable({
  items,
  filter,
  onFilter,
  search,
  onSearch,
  selected,
  checked,
  onToggle,
  onToggleAll,
  onOpen,
}: {
  items: CorrespondenceItem[]
  filter: 'All' | CorrCategory
  onFilter: (f: 'All' | CorrCategory) => void
  search: string
  onSearch: (v: string) => void
  selected: string | null
  checked: string[]
  onToggle: (id: string) => void
  onToggleAll: (ids: string[]) => void
  onOpen: (item: CorrespondenceItem) => void
}) {
  const [folder, setFolder] = useState('All folders')
  const folders = ['All folders', ...Array.from(new Set(items.map(item => item.folder).filter((name): name is string => Boolean(name))))]
  const visible = items.filter(item => {
    const byType = filter === 'All' || item.category === filter
    const byFolder = folder === 'All folders' || item.folder === folder
    const q = search.trim().toLowerCase()
    const byText = !q || `${item.subject} ${item.author} ${item.status} ${item.folder ?? ''}`.toLowerCase().includes(q)
    return byType && byFolder && byText
  })
  const allOn = visible.length > 0 && visible.every(i => checked.includes(i.id))

  return (
    <div className="flex-1 min-w-0 flex flex-col bg-white">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[#E2E8F0]">
        <div className="text-[11px] font-semibold tracking-wide text-slate-400 mr-1">CORRESPONDENCE</div>
        <div className="flex rounded border border-[#E2E8F0] overflow-hidden">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => onFilter(f)}
              className={`px-2.5 py-1 text-[12px] ${filter === f ? 'bg-[#0F172A] text-white' : 'bg-white text-slate-600 hover:bg-[#F8FAFC]'}`}
            >
              {f}
            </button>
          ))}
        </div>
        <select aria-label="Folder" value={folder} onChange={e => setFolder(e.target.value)} className="ml-auto h-7 border border-[#E2E8F0] rounded px-2 text-[12px] bg-white">
          {folders.map(name => <option key={name}>{name}</option>)}
        </select>
        <input
          aria-label="Search correspondence"
          value={search}
          onChange={e => onSearch(e.target.value)}
          placeholder="Search correspondence"
          className="h-7 w-52 border border-[#E2E8F0] rounded px-2 text-[12px] outline-none focus:ring-1 focus:ring-[#0F172A]"
        />
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-[12px]">
          <thead className="sticky top-0 bg-[#F8FAFC] text-left text-[11px] uppercase tracking-wide text-slate-500">
            <tr className="border-b border-[#E2E8F0]">
              <th className="w-8 px-2 py-1.5">
                <input aria-label="Select all correspondence" type="checkbox" checked={allOn} onChange={() => onToggleAll(allOn ? [] : visible.map(i => i.id))} />
              </th>
              <th className="w-10 px-1 py-1.5 font-medium">Type</th>
              <th className="px-2 py-1.5 font-medium w-28">Date</th>
              <th className="px-2 py-1.5 font-medium">Description / Subject</th>
              <th className="px-2 py-1.5 font-medium w-36">Author</th>
              <th className="px-2 py-1.5 font-medium w-24">Status</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(item => {
              const meta = iconFor[item.kind]
              const active = selected === item.id
              return (
                <tr
                  key={item.id}
                  onClick={() => onOpen(item)}
                  className={`border-b border-[#E2E8F0] cursor-pointer ${active ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'}`}
                >
                  <td className="px-2 py-1.5" onClick={e => e.stopPropagation()}>
                    <input aria-label={`Select ${item.subject}`} type="checkbox" checked={checked.includes(item.id)} onChange={() => onToggle(item.id)} />
                  </td>
                  <td className="px-1 py-1.5">
                    <span title={meta.label} className={meta.className}><meta.Icon size={15} /></span>
                  </td>
                  <td className="px-2 py-1.5 text-slate-500 whitespace-nowrap">{formatShort(item.date)}</td>
                  <td className="px-2 py-1.5 text-gray-800">
                    <button className="text-left hover:underline" onClick={() => onOpen(item)}>{item.subject}</button>
                    {item.folder && <div className="text-[10px] text-slate-400">{item.folder}</div>}
                  </td>
                  <td className="px-2 py-1.5 text-slate-600">{item.author}</td>
                  <td className="px-2 py-1.5">
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{item.status}</span>
                  </td>
                </tr>
              )
            })}
            {visible.length === 0 && (
              <tr><td colSpan={6} className="px-3 py-10 text-center text-slate-400">No correspondence in this view.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function formatShort(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
