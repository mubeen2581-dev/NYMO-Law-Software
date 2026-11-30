'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { mockCases, mockClients, mockStaff } from '@/lib/mockData'
import { formatDate, formatCurrency, PRACTICE_AREAS } from '@/lib/utils'
import { Search, Plus, Briefcase, Scale, Gavel, TrendingUp, Eye, Edit, FileText, Clock, ChevronRight, Filter } from 'lucide-react'

export default function CasesPage() {
  const [search, setSearch] = useState('')
  const [areaFilter, setAreaFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState<typeof mockCases[0] | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all')

  const filtered = mockCases.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.ref.toLowerCase().includes(search.toLowerCase()) ||
      c.client.toLowerCase().includes(search.toLowerCase())
    const matchArea = areaFilter === 'all' || c.practiceArea === areaFilter
    const matchStatus = statusFilter === 'all' || c.status.toLowerCase() === statusFilter
    return matchSearch && matchArea && matchStatus
  })

  const stats = [
    { label: 'Total Cases', value: mockCases.length, color: '#0d1b5c', icon: Briefcase },
    { label: 'Active', value: mockCases.filter(c => c.status === 'Active').length, color: '#10b981', icon: TrendingUp },
    { label: 'Legal Aid', value: mockCases.filter(c => c.legalAid).length, color: '#3253b7', icon: Scale },
    { label: 'Court Dates', value: mockCases.filter(c => c.courtDate).length, color: '#f59e0b', icon: Gavel },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: s.color + '15' }}>
                <s.icon size={16} style={{ color: s.color }} />
              </div>
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex items-center gap-4">
                <CardTitle>Cases & Matters</CardTitle>
                <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => setActiveTab('all')} className={`px-3 py-1.5 text-xs font-medium transition-colors ${activeTab === 'all' ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>All Cases</button>
                  <button onClick={() => setActiveTab('my')} className={`px-3 py-1.5 text-xs font-medium transition-colors ${activeTab === 'my' ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>My Cases</button>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input type="text" placeholder="Search cases..." value={search} onChange={e => setSearch(e.target.value)}
                    className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 w-52" />
                </div>
                <select value={areaFilter} onChange={e => setAreaFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option value="all">All Areas</option>
                  {PRACTICE_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="closed">Closed</option>
                </select>
                <Button size="sm" onClick={() => setShowNew(true)}>
                  <Plus size={14} /> New Case
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Case Reference', 'Title', 'Client', 'Practice Area', 'Solicitor', 'Status', 'Value', 'Court Date', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-4 py-4 text-xs font-mono text-gray-600 whitespace-nowrap">{c.ref}</td>
                      <td className="px-4 py-4">
                        <div className="text-sm font-medium text-gray-900 max-w-[200px] truncate">{c.title}</div>
                        {c.legalAid && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <Scale size={10} className="text-blue-500" />
                            <span className="text-xs text-blue-600">Legal Aid</span>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{c.client}</td>
                      <td className="px-4 py-4">
                        <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-md">{c.practiceArea}</span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600 whitespace-nowrap">{c.solicitor}</td>
                      <td className="px-4 py-4">
                        <Badge variant={statusToBadgeVariant(c.status)}>{c.status}</Badge>
                      </td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-800 whitespace-nowrap">{formatCurrency(c.value)}</td>
                      <td className="px-4 py-4 text-xs text-gray-500 whitespace-nowrap">
                        {c.courtDate ? formatDate(c.courtDate) : '—'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1">
                          <button onClick={() => setSelected(c)} className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50">
                            <Eye size={14} />
                          </button>
                          <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50">
                            <Edit size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Case Detail Modal */}
        <Modal open={!!selected} onClose={() => setSelected(null)} title="Case Details" size="xl">
          {selected && (
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="text-xs font-mono text-gray-400 mb-1">{selected.ref}</div>
                  <h3 className="text-xl font-bold text-gray-900">{selected.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">{selected.client} · {selected.practiceArea}</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant={statusToBadgeVariant(selected.status)}>{selected.status}</Badge>
                  {selected.legalAid && <Badge variant="info">Legal Aid</Badge>}
                  {selected.priority === 'High' && <Badge variant="urgent">High Priority</Badge>}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: 'Solicitor', value: selected.solicitor },
                  { label: 'Case Value', value: formatCurrency(selected.value) },
                  { label: 'Opened', value: formatDate(selected.openedDate) },
                  { label: 'Court Date', value: selected.courtDate ? formatDate(selected.courtDate) : 'Not set' },
                  { label: 'LAA Reference', value: selected.legalAidRef || 'N/A' },
                  { label: 'Practice Area', value: selected.practiceArea },
                ].map((item, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-3">
                    <div className="text-xs text-gray-400 mb-1">{item.label}</div>
                    <div className="text-sm font-semibold text-gray-800">{item.value}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Case Notes', icon: FileText, count: 12 },
                  { label: 'Documents', icon: FileText, count: 8 },
                  { label: 'Time Recorded', icon: Clock, count: '14.5h' },
                ].map((item, i) => (
                  <button key={i} className="bg-white border border-gray-200 rounded-xl p-4 text-left hover:border-navy-300 hover:shadow-sm transition-all">
                    <item.icon size={18} className="text-navy-700 mb-2" />
                    <div className="text-lg font-bold text-gray-900">{item.count}</div>
                    <div className="text-xs text-gray-500">{item.label}</div>
                  </button>
                ))}
              </div>

              <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
                <Button>Open Full Case</Button>
                <Button variant="outline">Add Time Entry</Button>
                <Button variant="outline">Upload Document</Button>
                <Button variant="outline">Add Note</Button>
              </div>
            </div>
          )}
        </Modal>

        {/* New Case Modal */}
        <Modal open={showNew} onClose={() => setShowNew(false)} title="Open New Case" size="lg">
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Input label="Case Title" placeholder="e.g. R v Smith – Crown Court" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Client</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500">
                  <option value="">Select client...</option>
                  {mockClients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Practice Area</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option value="">Select area...</option>
                  {PRACTICE_AREAS.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Assigned Solicitor</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  {mockStaff.filter(s => s.role === 'Solicitor').map(s => <option key={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Fee Type</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option>Fixed Fee</option>
                  <option>Hourly Rate</option>
                  <option>Legal Aid</option>
                  <option>Conditional Fee</option>
                </select>
              </div>
              <Input label="Estimated Value (£)" type="number" placeholder="0.00" />
              <Input label="Court Date" type="date" />
              <div className="col-span-2 flex items-center gap-2 bg-blue-50 rounded-lg p-3">
                <input type="checkbox" id="legalaid" className="w-4 h-4" />
                <label htmlFor="legalaid" className="text-sm text-blue-800">This is a legal aid matter</label>
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button onClick={() => setShowNew(false)}>Open Case</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
