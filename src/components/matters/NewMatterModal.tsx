'use client'

import { useEffect, useMemo, useState } from 'react'
import { X } from 'lucide-react'
import { MATTER_TYPES, PRACTICE_AREAS, STAFF, nextMatterNumber, type FundingType, type LegalMatter } from '@/data/mockMatters'
import { api } from '@/lib/api'
import type { ClientRecord } from '@/lib/records'

type ClientPick = { name: string; ref: string; email: string; phone: string; address: string; created: boolean }

export function NewMatterModal({
  numbers,
  clients,
  actor,
  onClose,
  onCreate,
}: {
  numbers: string[]
  clients: string[]
  actor: string
  onClose: () => void
  onCreate: (draft: {
    client: ClientPick
    matterType: string
    practiceArea: LegalMatter['practiceArea']
    responsible: string
    conflict: LegalMatter['conflict']
    conflictBy?: string
    conflictAt?: string
    funding: FundingType
    description: string
  }) => void
}) {
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<ClientPick | null>(null)
  const [creating, setCreating] = useState(false)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [practiceArea, setPracticeArea] = useState<LegalMatter['practiceArea']>('Conveyancing')
  const [matterType, setMatterType] = useState(MATTER_TYPES.Conveyancing[0])
  const [responsible, setResponsible] = useState(STAFF[0])
  const [funding, setFunding] = useState<FundingType>('Private')
  const [description, setDescription] = useState('')
  const [conflict, setConflict] = useState<LegalMatter['conflict']>('Pending')
  const [conflictBy, setConflictBy] = useState('')
  const [conflictAt, setConflictAt] = useState('')

  const [directory, setDirectory] = useState<ClientRecord[]>([])
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    api<ClientRecord[]>('/api/clients').then(setDirectory).catch(() => undefined)
  }, [])

  const types = MATTER_TYPES[practiceArea]
  const number = nextMatterNumber(numbers, responsible)
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return directory.slice(0, 5)
    return directory.filter(client => `${client.name} ${client.ref} ${client.email}`.toLowerCase().includes(q)).slice(0, 6)
  }, [query, directory])
  const exact = directory.find(client => client.name.toLowerCase() === query.trim().toLowerCase())

  function chooseArea(next: LegalMatter['practiceArea']) {
    setPracticeArea(next)
    setMatterType(MATTER_TYPES[next][0])
    if (next === 'Criminal Law') setFunding('Criminal Legal Aid')
    else if (funding === 'Criminal Legal Aid') setFunding('Private')
  }

  function selectClient(client: ClientPick) {
    setPicked(client)
    setQuery(client.name)
    setCreating(false)
    setConflict('Pending')
    setConflictBy('')
    setConflictAt('')
  }

  function runConflict() {
    if (!picked) return
    const duplicate = clients.some(name => name.toLowerCase() === picked.name.toLowerCase())
    const result = duplicate ? 'Conflict found' : 'Cleared'
    setConflict(result)
    setConflictBy(actor)
    setConflictAt('2026-12-02')
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="bg-white w-full max-w-lg max-h-[88vh] overflow-auto rounded-md border border-[#E2E8F0] shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] bg-[#0F172A] text-white rounded-t-md">
          <h2 className="text-[15px] font-semibold">New matter</h2>
          <button aria-label="Close new matter" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="p-4 grid grid-cols-2 gap-3 text-[13px]">
          <label className="col-span-2 block">
            <span className="text-[12px] text-slate-500">Client</span>
            <input aria-label="Search clients" value={query} onChange={e => { setQuery(e.target.value); setPicked(null); setCreating(false) }} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2" placeholder="Search name, reference or email" />
          </label>
          {!picked && (
            <div className="col-span-2 border border-[#E2E8F0] rounded max-h-28 overflow-auto">
              {matches.map(client => (
                <button key={client.id} type="button" onClick={() => selectClient({ name: client.name, ref: client.ref, email: client.email, phone: client.phone, address: client.address, created: false })} className="w-full text-left px-2 py-1.5 hover:bg-[#F8FAFC] border-b border-[#E2E8F0] last:border-0">
                  <span className="font-medium text-[#0F172A]">{client.name}</span>
                  <span className="text-[11px] text-slate-500"> · {client.ref}</span>
                </button>
              ))}
              {query.trim() && !exact && (
                <button type="button" onClick={() => { setCreating(true); setPicked({ name: query.trim(), ref: 'New client', email, phone, address: '', created: true }) }} className="w-full text-left px-2 py-1.5 text-[#2563EB]">
                  Create {query.trim()}
                </button>
              )}
              {exact && <p className="px-2 py-1.5 text-[11px] text-slate-500">This client already exists. Select the record above.</p>}
            </div>
          )}
          {picked && <p className="col-span-2 text-[12px] text-slate-600">{picked.created ? `New client ${picked.name}. A second record will not be created if this name already exists.` : `Using ${picked.ref}. No duplicate record will be created.`}</p>}
          {creating && (
            <>
              <label className="block"><span className="text-[12px] text-slate-500">Email</span>
                <input aria-label="New client email" value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2" />
              </label>
              <label className="block"><span className="text-[12px] text-slate-500">Phone</span>
                <input aria-label="New client phone" value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2" />
              </label>
            </>
          )}
          <label className="block">
            <span className="text-[12px] text-slate-500">Practice area</span>
            <select aria-label="Practice area" value={practiceArea} onChange={e => chooseArea(e.target.value as LegalMatter['practiceArea'])} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {PRACTICE_AREAS.map(area => <option key={area}>{area}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Matter type</span>
            <select aria-label="Matter type" value={matterType} onChange={e => setMatterType(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {types.map(type => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Funding</span>
            <select aria-label="Funding" value={funding} onChange={e => setFunding(e.target.value as FundingType)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              <option>Private</option>
              <option>Civil Legal Aid</option>
              <option>Criminal Legal Aid</option>
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Lead solicitor</span>
            <select aria-label="Lead solicitor" value={responsible} onChange={e => setResponsible(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {STAFF.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="col-span-2 block">
            <span className="text-[12px] text-slate-500">Description</span>
            <input aria-label="Description" value={description} onChange={e => setDescription(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2" placeholder="Short matter description" />
          </label>
          <div className="col-span-2 rounded border border-[#E2E8F0] px-2 py-2">
            <div className="text-[12px] text-slate-500">Conflict check</div>
            <div className="text-[13px] font-medium text-[#0F172A] mt-0.5">{conflict}</div>
            {conflictBy && <p className="text-[11px] text-slate-500">{conflict} by {conflictBy} on {conflictAt}</p>}
            <button type="button" disabled={!picked} onClick={runConflict} className="mt-1 h-7 px-2 rounded border border-[#E2E8F0] text-[12px] disabled:opacity-40">Run conflict search</button>
          </div>
          <p className="col-span-2 text-[12px] text-slate-500">Matter number {number}. The {matterType} fields, checklist and documents open with the file, and the extra details are completed there.{conflict !== 'Cleared' ? ' Time recording and billing stay blocked until the conflict check is cleared.' : ''}</p>
        </div>
        {saveError && <p className="px-4 text-[12px] text-red-600">{saveError}</p>}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#E2E8F0]">
          <button onClick={onClose} className="h-8 px-3 rounded border border-[#E2E8F0] text-[13px]">Cancel</button>
          <button
            disabled={!picked}
            onClick={() => {
              if (!picked) return
              void (async () => {
                setSaveError('')
                let client = { ...picked, email: creating ? email : picked.email, phone: creating ? phone : picked.phone }
                if (picked.created) {
                  if (!email.trim()) {
                    setSaveError('Enter an email for the new client.')
                    return
                  }
                  try {
                    const saved = await api<ClientRecord>('/api/clients', {
                      method: 'POST',
                      body: JSON.stringify({ name: picked.name, type: 'Individual', email, phone, address: '' }),
                    })
                    client = { name: saved.name, ref: saved.ref, email: saved.email, phone: saved.phone, address: saved.address, created: true }
                  } catch (err) {
                    setSaveError(err instanceof Error ? err.message : 'The client could not be saved.')
                    return
                  }
                }
                onCreate({
                  client,
                  matterType,
                  practiceArea,
                  responsible,
                  conflict,
                  conflictBy: conflictBy || undefined,
                  conflictAt: conflictAt || undefined,
                  funding,
                  description: description.trim() || `${picked.name} – ${matterType}`,
                })
              })()
            }}
            className="h-8 px-3 rounded bg-[#2563EB] text-white text-[13px] font-semibold disabled:opacity-40"
          >
            Open matter
          </button>
        </div>
      </div>
    </div>
  )
}
