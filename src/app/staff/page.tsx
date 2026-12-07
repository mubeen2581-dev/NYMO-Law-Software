'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { api } from '@/lib/api'
import type { StaffRecord } from '@/lib/records'
import { getInitials } from '@/lib/utils'
import { Users, UserCheck, Shield, Building2, Plus, Edit, Eye, Mail, Phone, Briefcase, Lock } from 'lucide-react'

const roles = ['Firm Administrator', 'Solicitor', 'Paralegal', 'Legal Secretary', 'Accounts Team', 'Compliance Officer']
const permissions = [
  { name: 'View all cases', admin: true, solicitor: true, paralegal: true, secretary: false, accounts: false },
  { name: 'Create/edit cases', admin: true, solicitor: true, paralegal: false, secretary: false, accounts: false },
  { name: 'Delete cases', admin: true, solicitor: false, paralegal: false, secretary: false, accounts: false },
  { name: 'View client data', admin: true, solicitor: true, paralegal: true, secretary: true, accounts: false },
  { name: 'Edit client data', admin: true, solicitor: true, paralegal: false, secretary: true, accounts: false },
  { name: 'Generate invoices', admin: true, solicitor: true, paralegal: false, secretary: false, accounts: true },
  { name: 'View accounts', admin: true, solicitor: false, paralegal: false, secretary: false, accounts: true },
  { name: 'Post account transactions', admin: true, solicitor: false, paralegal: false, secretary: false, accounts: true },
  { name: 'Submit legal aid claims', admin: true, solicitor: true, paralegal: false, secretary: false, accounts: false },
  { name: 'Manage staff & users', admin: true, solicitor: false, paralegal: false, secretary: false, accounts: false },
  { name: 'System settings', admin: true, solicitor: false, paralegal: false, secretary: false, accounts: false },
]

export default function StaffPage() {
  const [activeTab, setActiveTab] = useState<'staff' | 'permissions' | 'offices'>('staff')
  const [showNew, setShowNew] = useState(false)
  const [staffRows, setStaffRows] = useState<StaffRecord[]>([])
  const [selected, setSelected] = useState<StaffRecord | null>(null)

  useEffect(() => {
    api<StaffRecord[]>('/api/staff').then(setStaffRows).catch(() => undefined)
  }, [])

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Staff', value: staffRows.length, icon: Users, color: '#0F172A' },
            { label: 'Solicitors', value: staffRows.filter(s => s.role === 'Solicitor').length, icon: UserCheck, color: '#2563EB' },
            { label: 'Support Staff', value: staffRows.filter(s => !['Solicitor', 'Firm Administrator'].includes(s.role)).length, icon: Users, color: '#10b981' },
            { label: 'Offices', value: 1, icon: Building2, color: '#f59e0b' },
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
          {(['staff', 'permissions', 'offices'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500'}`}>
              {tab === 'staff' ? 'Staff Members' : tab === 'permissions' ? 'Role Permissions' : 'Offices'}
            </button>
          ))}
        </div>

        {activeTab === 'staff' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Staff Members</CardTitle>
                <Button size="sm" onClick={() => setShowNew(true)}>
                  <Plus size={14} /> Add Staff Member
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {staffRows.map(staff => (
                  <div key={staff.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/70 transition-colors">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0" style={{ background: '#0F172A' }}>
                      {getInitials(staff.name)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-semibold text-gray-900 text-sm">{staff.name}</div>
                        <Badge variant="default" className="text-xs">{staff.role}</Badge>
                      </div>
                      <div className="flex items-center gap-4 mt-0.5">
                        <span className="flex items-center gap-1 text-xs text-gray-400"><Mail size={11} /> {staff.email}</span>
                        <span className="flex items-center gap-1 text-xs text-gray-400"><Phone size={11} /> {staff.phone}</span>
                        <span className="flex items-center gap-1 text-xs text-gray-400"><Building2 size={11} /> {staff.office}</span>
                      </div>
                      {staff.practiceAreas.length > 0 && (
                        <div className="flex gap-1 mt-1">
                          {staff.practiceAreas.map(a => (
                            <span key={a} className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">{a}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-6 text-center">
                      <div>
                        <div className="text-lg font-bold text-gray-900">{staff.activeCases}</div>
                        <div className="text-xs text-gray-400">Cases</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-gray-900">{staff.billableHours}h</div>
                        <div className="text-xs text-gray-400">Billable</div>
                      </div>
                    </div>
                    <Badge variant={statusToBadgeVariant(staff.status)}>{staff.status}</Badge>
                    <div className="flex gap-1">
                      <button onClick={() => setSelected(staff)} className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Eye size={14} /></button>
                      <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Edit size={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === 'permissions' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Role-Based Permissions</CardTitle>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Shield size={12} /> Permissions are managed by the Firm Administrator
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    <th className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3 w-56">Permission</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Admin</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Solicitor</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Paralegal</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Secretary</th>
                    <th className="text-center text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">Accounts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {permissions.map((p, i) => (
                    <tr key={i} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-sm text-gray-700">{p.name}</td>
                      {[p.admin, p.solicitor, p.paralegal, p.secretary, p.accounts].map((val, j) => (
                        <td key={j} className="px-4 py-3 text-center">
                          <div className={`inline-flex w-5 h-5 rounded-full items-center justify-center ${val ? 'bg-green-100' : 'bg-gray-100'}`}>
                            {val ? <span className="text-green-600 text-xs">✓</span> : <span className="text-gray-300 text-xs">–</span>}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {activeTab === 'offices' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border-2 border-navy-200 p-5" style={{ borderColor: '#2563EB15' }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: '#0F172A' }}>
                  <Building2 size={18} className="text-white" />
                </div>
                <div>
                  <div className="font-bold text-gray-900">London – Head Office</div>
                  <Badge variant="active" className="mt-1">Main Office</Badge>
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-600">
                <div>📍 1 Temple Court, Fleet Street, London EC4Y 1AA</div>
                <div>📞 020 7123 4567</div>
                <div>✉️ info@nymolaw.co.uk</div>
                <div>👥 {staffRows.length} staff members</div>
              </div>
              <Button size="sm" variant="outline" className="mt-4">Edit Office</Button>
            </div>
            <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:border-navy-300 transition-colors">
              <Plus size={24} className="text-gray-300 mb-2" />
              <div className="font-medium text-gray-500">Add New Office</div>
              <div className="text-xs text-gray-400 mt-1">Branch offices and additional locations</div>
            </div>
          </div>
        )}

        {/* New Staff Modal */}
        <Modal open={showNew} onClose={() => setShowNew(false)} title="Add Staff Member" size="md">
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input label="First Name" placeholder="First name" />
              <Input label="Last Name" placeholder="Last name" />
              <Input label="Email" type="email" placeholder="staff@nymolaw.co.uk" />
              <Input label="Phone" placeholder="020 7123 4567" />
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Role</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  {roles.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Office</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option>London – Head Office</option>
                </select>
              </div>
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-800">
              <Lock size={12} className="inline mr-1" /> A secure login invitation will be sent to the staff member's email address.
            </div>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button onClick={() => setShowNew(false)}>Add & Send Invite</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
