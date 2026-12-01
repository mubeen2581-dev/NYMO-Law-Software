'use client'

import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { ACTIVITY_CODES } from '@/data/mockMatters'
import { formatCurrency } from '@/lib/utils'

export function TimeEntryModal({
  matterNo,
  onClose,
  onSave,
}: {
  matterNo: string
  onClose: () => void
  onSave: (entry: { activity: string; description: string; hours: number; rate: number }) => void
}) {
  const [activity, setActivity] = useState(ACTIVITY_CODES[0].code)
  const [description, setDescription] = useState('')
  const [hours, setHours] = useState('0.1')
  const [running, setRunning] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const code = ACTIVITY_CODES.find(a => a.code === activity) ?? ACTIVITY_CODES[0]
  const duration = running ? seconds / 3600 : Number(hours) || 0

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(id)
  }, [running])

  const clock = [Math.floor(seconds / 3600), Math.floor((seconds % 3600) / 60), seconds % 60]
    .map(n => String(n).padStart(2, '0'))
    .join(':')

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="bg-white w-full max-w-md rounded-md border border-[#E2E8F0] shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0]">
          <h2 className="text-[15px] font-semibold text-[#1E365E]">Time entry · {matterNo}</h2>
          <button aria-label="Close time entry" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="p-4 space-y-3 text-[13px]">
          <div className="flex items-center justify-between bg-[#F4F6F9] rounded px-3 py-2">
            <div>
              <div className="text-[11px] uppercase text-slate-500">Timer</div>
              <div className="font-mono text-[18px] text-[#1E365E]">{clock}</div>
            </div>
            <button
              onClick={() => {
                if (running) {
                  setRunning(false)
                  setHours((seconds / 3600).toFixed(2))
                } else {
                  setSeconds(Math.round((Number(hours) || 0) * 3600))
                  setRunning(true)
                }
              }}
              className={`h-8 px-3 rounded text-white text-[12px] font-semibold ${running ? 'bg-red-600' : 'bg-[#F69139]'}`}
            >
              {running ? 'Stop' : 'Start'}
            </button>
          </div>
          <label className="block">
            <span className="text-[12px] text-slate-500">Activity code</span>
            <select aria-label="Activity code" value={activity} onChange={e => setActivity(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2">
              {ACTIVITY_CODES.map(a => <option key={a.code} value={a.code}>{a.code} · {a.label} · {formatCurrency(a.rate)}/h</option>)}
            </select>
          </label>
          <label className="block">
            <span className="text-[12px] text-slate-500">Duration (hours)</span>
            <input aria-label="Duration" type="number" min="0.1" step="0.1" disabled={running} value={running ? duration.toFixed(2) : hours} onChange={e => setHours(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2 disabled:bg-slate-50" />
          </label>
          <div className="text-[12px] text-slate-600">Amount {formatCurrency(duration * code.rate)} at {formatCurrency(code.rate)}/h</div>
          <label className="block">
            <span className="text-[12px] text-slate-500">Billing description</span>
            <textarea aria-label="Billing description" value={description} onChange={e => setDescription(e.target.value)} rows={3} className="mt-1 w-full border border-[#E2E8F0] rounded px-2 py-1.5" placeholder="Attendance on client regarding exchange" />
          </label>
        </div>
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-[#E2E8F0]">
          <button onClick={onClose} className="h-8 px-3 rounded border border-[#E2E8F0] text-[13px]">Cancel</button>
          <button
            disabled={!description.trim() || duration <= 0}
            onClick={() => onSave({ activity: code.label, description: description.trim(), hours: Math.round(duration * 100) / 100, rate: code.rate })}
            className="h-8 px-3 rounded bg-[#F69139] text-white text-[13px] font-semibold disabled:opacity-40"
          >
            Save time
          </button>
        </div>
      </div>
    </div>
  )
}
