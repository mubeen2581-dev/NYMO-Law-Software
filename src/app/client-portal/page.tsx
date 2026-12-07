'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isLiveData } from '@/lib/dataMode'
import { mockClients } from '@/lib/mockData'
import { Globe, Users, MessageSquare, FileText, Eye, Settings, CheckCircle, Clock, Mail, Send, Bell, Lock, Smartphone } from 'lucide-react'

export default function ClientPortalPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'clients' | 'messages' | 'settings'>('overview')

  const portalClients = isLiveData() ? [] : mockClients.filter(c => c.status === 'Active').slice(0, 5)

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Portal Active Clients', value: String(portalClients.length), icon: Users, color: '#0F172A' },
            { label: 'Unread Messages', value: isLiveData() ? '0' : '3', icon: MessageSquare, color: '#f59e0b' },
            { label: 'Docs Awaiting Signature', value: isLiveData() ? '0' : '2', icon: FileText, color: '#6366f1' },
            { label: 'Pending Onboarding Forms', value: isLiveData() ? '0' : '1', icon: Clock, color: '#ef4444' },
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

        {/* Portal Banner */}
        <div className="bg-gradient-to-r from-navy-900 to-navy-700 rounded-2xl p-6 text-white relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-3">
              <Globe size={24} className="text-gold-400" />
              <div>
                <h3 className="font-bold text-xl">Client Portal</h3>
                <p className="text-white/60 text-sm">portal.nymolaw.co.uk</p>
              </div>
            </div>
            <p className="text-white/70 text-sm max-w-xl mb-4">
              Give your clients secure 24/7 access to their case information, documents, invoices and secure messaging.
              Available on all desktop and mobile browsers.
            </p>
            <div className="flex gap-3">
              <Button className="bg-gold-500 hover:bg-gold-400 text-white"><Eye size={14} /> Preview Portal</Button>
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10"><Settings size={14} /> Configure</Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 gap-1">
          {(['overview', 'clients', 'messages', 'settings'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500'}`}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card>
              <CardHeader><CardTitle>Recent Portal Activity</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-gray-50">
                  {[
                    { client: 'James Robertson', action: 'Logged in', time: '2h ago', icon: '🔒' },
                    { client: 'Sarah Mitchell', action: 'Signed Financial Consent Order', time: '5h ago', icon: '✍️' },
                    { client: 'Patel & Sons Ltd', action: 'Uploaded passport scan', time: '1d ago', icon: '📎' },
                    { client: 'Emma Thompson', action: 'Sent message to solicitor', time: '2d ago', icon: '💬' },
                    { client: 'David Okafor', action: 'Completed onboarding form', time: '3d ago', icon: '✅' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 px-5 py-3">
                      <span className="text-lg">{item.icon}</span>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">{item.client}</div>
                        <div className="text-xs text-gray-500">{item.action}</div>
                      </div>
                      <div className="text-xs text-gray-400">{item.time}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle>Portal Features</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'Case Status Updates', enabled: true },
                  { label: 'Document Upload/Download', enabled: true },
                  { label: 'Secure Messaging', enabled: true },
                  { label: 'Invoice Viewing', enabled: true },
                  { label: 'Online Payments', enabled: true },
                  { label: 'Electronic Signatures', enabled: true },
                  { label: 'Appointment Booking', enabled: false },
                  { label: 'Video Consultations', enabled: false },
                ].map((f, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">{f.label}</span>
                    <div className={`w-10 h-5 rounded-full flex items-center transition-all ${f.enabled ? 'bg-green-500' : 'bg-gray-200'}`}>
                      <div className={`w-4 h-4 bg-white rounded-full shadow transition-all mx-0.5 ${f.enabled ? 'translate-x-5' : ''}`}></div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'clients' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Portal Client Access</CardTitle>
                <Button size="sm"><Mail size={14} /> Invite Client</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Client', 'Email', 'Portal Status', 'Last Login', 'Messages', 'Docs', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {portalClients.map((client, i) => (
                    <tr key={client.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{client.name}</td>
                      <td className="px-4 py-3 text-xs text-gray-500">{client.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={i < 4 ? 'active' : 'pending'}>{i < 4 ? 'Active' : 'Invited'}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">{['2h ago', '1d ago', '3d ago', '5d ago', 'Never'][i]}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{[2, 0, 1, 0, 0][i]}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{[3, 5, 2, 7, 1][i]}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button className="text-xs text-navy-700 hover:underline">View</button>
                          <span className="text-gray-200">|</span>
                          <button className="text-xs text-gray-400 hover:underline">Revoke</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {activeTab === 'messages' && (
          <Card>
            <CardHeader><CardTitle>Secure Messages</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {[
                { from: 'Sarah Mitchell', subject: 'Question about financial hearing date', time: '5h ago', unread: true },
                { from: 'Emma Thompson', subject: 'Documents uploaded – ET1 supporting evidence', time: '2d ago', unread: true },
                { from: 'James Robertson', subject: 'Thanks for the update', time: '3d ago', unread: false },
                { from: 'David Okafor', subject: 'Medical report – when can we expect an update?', time: '5d ago', unread: false },
              ].map((msg, i) => (
                <div key={i} className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer hover:shadow-sm transition-all ${msg.unread ? 'bg-blue-50/50 border-blue-100' : 'bg-gray-50/30 border-gray-100'}`}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold bg-navy-900 flex-shrink-0" style={{ background: '#0F172A' }}>
                    {msg.from.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm ${msg.unread ? 'font-bold text-gray-900' : 'font-medium text-gray-700'}`}>{msg.from}</span>
                      {msg.unread && <span className="w-2 h-2 rounded-full bg-blue-500"></span>}
                    </div>
                    <div className={`text-sm mt-0.5 ${msg.unread ? 'text-gray-800' : 'text-gray-500'}`}>{msg.subject}</div>
                  </div>
                  <div className="text-xs text-gray-400">{msg.time}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}
