'use client'
import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { mockTimeEntries, mockCases, mockStaff } from '@/lib/mockData'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Clock, Play, Pause, Square, Plus, Edit, Trash2, DollarSign, TrendingUp, Users, CheckSquare } from 'lucide-react'

export default function TimeRecordingPage() {
  const [timerActive, setTimerActive] = useState(false)
  const [timerSeconds, setTimerSeconds] = useState(0)
  const [showManual, setShowManual] = useState(false)
  const [activeTab, setActiveTab] = useState<'entries' | 'timesheets' | 'rates'>('entries')
  const [unbilledOnly, setUnbilledOnly] = useState(false)
  const [feeEarner, setFeeEarner] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('new') === '1') setShowManual(true)
    if (params.get('unbilled') === '1') setUnbilledOnly(true)
    setFeeEarner(params.get('fee') || '')
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (timerActive) {
      interval = setInterval(() => setTimerSeconds(s => s + 1), 1000)
    }
    return () => clearInterval(interval)
  }, [timerActive])

  const formatTimer = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, '0')
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0')
    const sec = (s % 60).toString().padStart(2, '0')
    return `${h}:${m}:${sec}`
  }

  const totalHours = mockTimeEntries.reduce((s, e) => s + e.hours, 0)
  const billedHours = mockTimeEntries.filter(e => e.billed).reduce((s, e) => s + e.hours, 0)
  const unbilledValue = mockTimeEntries.filter(e => !e.billed && e.chargeable).reduce((s, e) => s + e.hours * e.rate, 0)

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Timer Widget */}
        <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-white/60 text-sm mb-1">Active Timer</div>
              <div className="text-5xl font-mono font-bold tracking-wider">{formatTimer(timerSeconds)}</div>
              <div className="text-white/50 text-xs mt-2">
                {timerActive ? '⏱ Recording time...' : timerSeconds > 0 ? 'Timer paused' : 'Press Start to begin recording'}
              </div>
            </div>
            <div className="text-right">
              <div className="flex gap-3 mb-4 justify-end">
                {!timerActive ? (
                  <button onClick={() => setTimerActive(true)}
                    className="flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-white px-5 py-3 rounded-xl font-semibold transition-colors">
                    <Play size={18} /> Start
                  </button>
                ) : (
                  <button onClick={() => setTimerActive(false)}
                    className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-5 py-3 rounded-xl font-semibold transition-colors">
                    <Pause size={18} /> Pause
                  </button>
                )}
                {timerSeconds > 0 && (
                  <button onClick={() => { setTimerActive(false); setTimerSeconds(0); setShowManual(true) }}
                    className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-white px-5 py-3 rounded-xl font-semibold transition-colors">
                    <CheckSquare size={18} /> Save
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3 text-right">
                <div>
                  <div className="text-white/50 text-xs">Today's Hours</div>
                  <div className="font-bold text-lg">6.5h</div>
                </div>
                <div>
                  <div className="text-white/50 text-xs">Today's Value</div>
                  <div className="font-bold text-lg">£1,202.50</div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div>
              <div className="text-white/50 text-xs mb-1.5">Link to Case</div>
              <select className="w-full text-sm bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none">
                <option value="" className="text-gray-800 bg-white">Select case...</option>
                {mockCases.map(c => <option key={c.id} value={c.ref} className="text-gray-800 bg-white">{c.ref} – {c.client}</option>)}
              </select>
            </div>
            <div>
              <div className="text-white/50 text-xs mb-1.5">Work Description</div>
              <input placeholder="Brief description of work..." className="w-full text-sm bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white placeholder:text-white/40 focus:outline-none" />
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Hours This Month', value: `${totalHours}h`, icon: Clock, color: '#0F172A' },
            { label: 'Billed Hours', value: `${billedHours}h`, icon: CheckSquare, color: '#10b981' },
            { label: 'Unbilled Value', value: formatCurrency(unbilledValue), icon: DollarSign, color: '#f59e0b' },
            { label: 'Team Efficiency', value: '78%', icon: TrendingUp, color: '#2563EB' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: s.color + '15' }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 gap-1">
          {(['entries', 'timesheets', 'rates'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab === 'entries' ? 'Time Entries' : tab === 'timesheets' ? 'Timesheets' : 'Hourly Rates'}
            </button>
          ))}
        </div>

        {activeTab === 'entries' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{unbilledOnly ? 'Unbilled time' : 'Time Entries'}{feeEarner ? ` · ${feeEarner}` : ''}</CardTitle>
                <Button size="sm" onClick={() => setShowManual(true)}><Plus size={14} /> Add Manual Entry</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Date', 'Solicitor', 'Case', 'Description', 'Hours', 'Rate', 'Value', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {mockTimeEntries.filter(entry => (!unbilledOnly || !entry.billed) && (!feeEarner || entry.solicitor === feeEarner)).map(entry => (
                    <tr key={entry.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{formatDate(entry.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">{entry.solicitor}</td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-500">{entry.caseRef}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 max-w-xs truncate">{entry.description}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">{entry.hours}h</td>
                      <td className="px-4 py-3 text-sm text-gray-600">£{entry.rate}/hr</td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">{formatCurrency(entry.hours * entry.rate)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={entry.billed ? 'active' : entry.chargeable ? 'pending' : 'default'}>
                          {entry.billed ? 'Billed' : entry.chargeable ? 'Unbilled' : 'Non-chargeable'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Edit size={13} /></button>
                          <button className="p-1.5 rounded text-gray-400 hover:text-red-500 hover:bg-red-50"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {activeTab === 'rates' && (
          <Card>
            <CardHeader><CardTitle>Staff Hourly Rates</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Staff Member', 'Role', 'Standard Rate', 'Legal Aid Rate', 'Effective From'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {mockStaff.map((staff, i) => (
                    <tr key={staff.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{staff.name}</td>
                      <td className="px-4 py-3"><span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{staff.role}</span></td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">£{[185, 185, 195, 125, 95, 0][i] || 0}/hr</td>
                      <td className="px-4 py-3 text-sm text-gray-600">£{[113, 113, 113, 71, 0, 0][i] || 0}/hr</td>
                      <td className="px-4 py-3 text-xs text-gray-400">01 Apr 2024</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Manual Entry Modal */}
        <Modal open={showManual} onClose={() => setShowManual(false)} title="Add Time Entry" size="md">
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Time (HH:MM)</label>
                <input type="time" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500" defaultValue="09:00" />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Case</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                {mockCases.map(c => <option key={c.id}>{c.ref} – {c.client}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Description of Work</label>
              <textarea rows={3} placeholder="Describe the work carried out..." className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Hours" type="number" step="0.25" placeholder="0.00" defaultValue={timerSeconds > 0 ? (timerSeconds / 3600).toFixed(2) : ''} />
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Type</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option>Chargeable</option>
                  <option>Non-chargeable</option>
                  <option>Legal Aid</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowManual(false)}>Cancel</Button>
              <Button onClick={() => { setShowManual(false); setTimerSeconds(0) }}>Save Entry</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
