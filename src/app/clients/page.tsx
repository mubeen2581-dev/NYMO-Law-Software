'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { api } from '@/lib/api'
import type { ClientRecord } from '@/lib/records'
import { formatDate, getInitials } from '@/lib/utils'
import { Search, Filter, Plus, Users, UserCheck, Building2, AlertCircle, Eye, Edit, Phone, Mail, MapPin, Briefcase, Shield } from 'lucide-react'

export default function ClientsPage() {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [clients, setClients] = useState<ClientRecord[]>([])
  const [selected, setSelected] = useState<ClientRecord | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ kind: 'Individual', first: '', last: '', email: '', phone: '', dob: '', address: '', city: '', postcode: '' })
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api<ClientRecord[]>('/api/clients').then(setClients).catch(() => undefined)
    if (new URLSearchParams(window.location.search).get('new') === '1') setShowNew(true)
  }, [])

  async function createClient() {
    setFormError('')
    const name = form.kind === 'Business' ? form.first.trim() : [form.first, form.last].filter(Boolean).join(' ').trim()
    if (name.length < 2 || !form.email.trim()) {
      setFormError('Enter the client name and email.')
      return
    }
    setSaving(true)
    try {
      const created = await api<ClientRecord>('/api/clients', {
        method: 'POST',
        body: JSON.stringify({
          name,
          type: form.kind,
          email: form.email,
          phone: form.phone,
          address: [form.address, form.city, form.postcode].filter(Boolean).join(', '),
          dob: form.dob,
        }),
      })
      setClients(rows => [...rows, created])
      setShowNew(false)
      setForm({ kind: 'Individual', first: '', last: '', email: '', phone: '', dob: '', address: '', city: '', postcode: '' })
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'The client could not be saved.')
    } finally {
      setSaving(false)
    }
  }

  const filtered = clients.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.ref.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'all' || c.type.toLowerCase() === typeFilter
    const matchStatus = statusFilter === 'all' || c.status.toLowerCase() === statusFilter
    return matchSearch && matchType && matchStatus
  })

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Clients', value: clients.length, icon: Users, color: '#0F172A' },
            { label: 'Individual', value: clients.filter(c => c.type === 'Individual').length, icon: UserCheck, color: '#2563EB' },
            { label: 'Business', value: clients.filter(c => c.type === 'Business').length, icon: Building2, color: '#10b981' },
            { label: 'AML Pending', value: clients.filter(c => c.amlStatus !== 'Verified').length, icon: AlertCircle, color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: s.color + '15' }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
              </div>
              <div className="text-2xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <CardTitle>All Clients</CardTitle>
              <div className="flex gap-2 flex-wrap">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search clients..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 w-52"
                  />
                </div>
                <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500">
                  <option value="all">All Types</option>
                  <option value="individual">Individual</option>
                  <option value="business">Business</option>
                </select>
                <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500">
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <Button size="sm" onClick={() => setShowNew(true)}>
                  <Plus size={14} /> New Client
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-6 py-3">Client</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Reference</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Type</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Contact</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Cases</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">AML</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Status</th>
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(client => (
                    <tr key={client.id} className="hover:bg-gray-50/70 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: '#0F172A' }}>
                            {getInitials(client.name)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">{client.name}</div>
                            <div className="text-xs text-gray-400">{client.address.split(',').slice(-2).join(',').trim()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-mono text-gray-600">{client.ref}</td>
                      <td className="px-4 py-4">
                        <Badge variant={client.type === 'Business' ? 'info' : 'default'}>{client.type}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="text-xs text-gray-600">{client.email}</div>
                        <div className="text-xs text-gray-400">{client.phone}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700">
                          <Briefcase size={12} className="text-gray-400" /> {client.cases}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={statusToBadgeVariant(client.amlStatus)}>{client.amlStatus}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge variant={statusToBadgeVariant(client.status)}>{client.status}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setSelected(client)} className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50 transition-colors" title="View">
                            <Eye size={14} />
                          </button>
                          <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50 transition-colors" title="Edit">
                            <Edit size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400 text-sm">No clients found matching your search.</div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Client Detail Modal */}
        <Modal open={!!selected} onClose={() => setSelected(null)} title="Client Details" size="lg">
          {selected && (
            <div className="p-6 space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold" style={{ background: '#0F172A' }}>
                  {getInitials(selected.name)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selected.name}</h3>
                  <p className="text-sm text-gray-500">{selected.ref} · {selected.type}</p>
                </div>
                <div className="ml-auto flex gap-2">
                  <Badge variant={statusToBadgeVariant(selected.status)}>{selected.status}</Badge>
                  <Badge variant={statusToBadgeVariant(selected.amlStatus)}>AML: {selected.amlStatus}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2"><UserCheck size={14} /> Contact Information</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm"><Mail size={13} className="text-gray-400" /> {selected.email}</div>
                    <div className="flex items-center gap-2 text-sm"><Phone size={13} className="text-gray-400" /> {selected.phone}</div>
                    <div className="flex items-start gap-2 text-sm"><MapPin size={13} className="text-gray-400 mt-0.5" /> {selected.address}</div>
                    {selected.dob && <div className="text-sm text-gray-600">DOB: {formatDate(selected.dob)}</div>}
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2"><Briefcase size={14} /> Case Summary</h4>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <div className="text-2xl font-bold text-gray-900">{selected.cases}</div>
                    <div className="text-xs text-gray-500">Active Cases</div>
                  </div>
                  <div className="text-xs text-gray-500">Client since {formatDate(selected.createdAt)}</div>
                </div>
              </div>

              <div className="bg-blue-50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-blue-900 flex items-center gap-2 mb-3">
                  <Shield size={14} /> AML / KYC Compliance
                </h4>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800 mb-1">ID Check</div>
                    <Badge variant={selected.amlStatus === 'Verified' ? 'active' : 'pending'}>{selected.amlStatus === 'Verified' ? 'Passed' : 'Pending'}</Badge>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800 mb-1">Address</div>
                    <Badge variant={selected.amlStatus === 'Verified' ? 'active' : 'pending'}>{selected.amlStatus === 'Verified' ? 'Verified' : 'Pending'}</Badge>
                  </div>
                  <div className="bg-white rounded-lg p-3 text-center">
                    <div className="font-semibold text-gray-800 mb-1">Sanctions</div>
                    <Badge variant="active">Clear</Badge>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="primary">View Cases</Button>
                <Button variant="outline">Edit Client</Button>
                <Button variant="outline">Upload Document</Button>
                <Button variant="ghost" className="ml-auto text-red-500 hover:bg-red-50">Archive</Button>
              </div>
            </div>
          )}
        </Modal>

        {/* New Client Modal */}
        <Modal open={showNew} onClose={() => setShowNew(false)} title="Add New Client" size="lg">
          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <select value={form.kind} onChange={e => setForm(current => ({ ...current, kind: e.target.value }))} className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500">
                  <option value="Individual">Individual Client</option>
                  <option value="Business">Business Client</option>
                </select>
              </div>
              <Input label={form.kind === 'Business' ? 'Organisation' : 'First Name'} placeholder={form.kind === 'Business' ? 'Company name' : 'Enter first name'} value={form.first} onChange={e => setForm(current => ({ ...current, first: e.target.value }))} />
              <Input label="Last Name" placeholder="Enter last name" value={form.last} onChange={e => setForm(current => ({ ...current, last: e.target.value }))} disabled={form.kind === 'Business'} />
              <Input label="Email Address" type="email" placeholder="client@email.com" value={form.email} onChange={e => setForm(current => ({ ...current, email: e.target.value }))} />
              <Input label="Phone Number" placeholder="07700 900000" value={form.phone} onChange={e => setForm(current => ({ ...current, phone: e.target.value }))} />
              <Input label="Date of Birth" type="date" value={form.dob} onChange={e => setForm(current => ({ ...current, dob: e.target.value }))} />
              <Input label="National Insurance No." placeholder="AB 12 34 56 C" />
              <div className="col-span-2">
                <Input label="Address" placeholder="Street address" value={form.address} onChange={e => setForm(current => ({ ...current, address: e.target.value }))} />
              </div>
              <Input label="City" placeholder="City" value={form.city} onChange={e => setForm(current => ({ ...current, city: e.target.value }))} />
              <Input label="Postcode" placeholder="Postcode" value={form.postcode} onChange={e => setForm(current => ({ ...current, postcode: e.target.value }))} />
            </div>
            <div className="border-t border-gray-100 pt-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">AML / Identity Check</h4>
              <div className="flex gap-3">
                <Button variant="outline" size="sm"><Shield size={13} /> Run Identity Check</Button>
                <Button variant="outline" size="sm">Upload ID Documents</Button>
              </div>
            </div>
            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button variant="primary" disabled={saving} onClick={() => { void createClient() }}>{saving ? 'Saving…' : 'Create Client'}</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
