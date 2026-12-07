'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { currentAccess } from '@/lib/access'
import { api } from '@/lib/api'
import { currentDataMode, setDataMode, type DataMode } from '@/lib/dataMode'
import { Building2, Scale, Shield, Bell, Users, FileText, CreditCard, Globe, Lock, Database, Palette, Mail } from 'lucide-react'

const settingSections = [
  { id: 'firm', label: 'Firm Details', icon: Building2 },
  { id: 'billing', label: 'Billing & VAT', icon: CreditCard },
  { id: 'documents', label: 'Documents & Templates', icon: FileText },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security & Access', icon: Shield },
  { id: 'data', label: 'Data & Backups', icon: Database },
  { id: 'branding', label: 'Branding', icon: Palette },
  { id: 'compliance', label: 'Compliance', icon: Scale },
]

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('firm')

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('section') === 'data') setActiveSection('data')
  }, [])

  return (
    <DashboardLayout>
      <div className="flex gap-5 animate-fade-in">
        {/* Settings Nav */}
        <div className="w-56 flex-shrink-0">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {settingSections.map(section => (
              <button key={section.id} onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-sm text-left transition-colors border-b border-gray-50 last:border-0 ${activeSection === section.id ? 'bg-navy-50 text-navy-900 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                style={activeSection === section.id ? { background: '#0F172A0d', color: '#0F172A' } : {}}>
                <section.icon size={15} className={activeSection === section.id ? '' : 'text-gray-400'} />
                {section.label}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Content */}
        <div className="flex-1">
          {activeSection === 'firm' && (
            <Card>
              <CardHeader><CardTitle>Firm Details</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Firm Name" defaultValue="Blackstone Solicitors" />
                  <Input label="SRA Number" defaultValue="12345678" />
                  <Input label="Address Line 1" defaultValue="1 Temple Court" />
                  <Input label="Address Line 2" defaultValue="Fleet Street" />
                  <Input label="City" defaultValue="London" />
                  <Input label="Postcode" defaultValue="EC4Y 1AA" />
                  <Input label="DX Address" defaultValue="DX 123456 London" />
                  <Input label="Phone" defaultValue="020 7123 4567" />
                  <Input label="Email" defaultValue="info@nymolaw.co.uk" type="email" />
                  <Input label="Website" defaultValue="https://blackstonesolicitors.co.uk" />
                  <Input label="VAT Number" defaultValue="GB 123 4567 89" />
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Jurisdiction</label>
                    <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                      <option>England & Wales</option>
                      <option>Scotland</option>
                      <option>Northern Ireland</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <Button>Save Changes</Button>
                  <Button variant="outline">Reset</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeSection === 'billing' && (
            <Card>
              <CardHeader><CardTitle>Billing & VAT Settings</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <Input label="Default VAT Rate (%)" defaultValue="20" type="number" />
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Default Payment Terms</label>
                    <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                      <option>14 days</option>
                      <option>30 days</option>
                      <option>60 days</option>
                      <option>On receipt</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Invoice Numbering</label>
                    <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                      <option>INV/YYYY/NNNN</option>
                      <option>INVYYYYNNNN</option>
                      <option>Custom prefix</option>
                    </select>
                  </div>
                  <Input label="Next Invoice Number" defaultValue="150" type="number" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Invoice Footer Text</label>
                  <textarea rows={3} defaultValue="Blackstone Solicitors is authorised and regulated by the Solicitors Regulation Authority (SRA No. 12345678). VAT Registration GB 123 4567 89." className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none resize-none" />
                </div>
                <Button>Save Changes</Button>
              </CardContent>
            </Card>
          )}

          {activeSection === 'security' && (
            <Card>
              <CardHeader><CardTitle>Security & Access</CardTitle></CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-4">
                  {[
                    { label: 'Multi-Factor Authentication (MFA)', desc: 'Require MFA for all users', enabled: true },
                    { label: 'Session Timeout', desc: 'Auto-logout after 30 minutes of inactivity', enabled: true },
                    { label: 'IP Allowlist', desc: 'Restrict access to approved IP addresses', enabled: false },
                    { label: 'Audit Log', desc: 'Record all user actions and data access', enabled: true },
                    { label: 'Document Access History', desc: 'Track who opens each document', enabled: true },
                    { label: 'Password Complexity', desc: 'Require strong passwords (min 12 chars)', enabled: true },
                  ].map((setting, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{setting.label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{setting.desc}</div>
                      </div>
                      <div className={`w-12 h-6 rounded-full flex items-center transition-all cursor-pointer ${setting.enabled ? 'bg-green-500' : 'bg-gray-300'}`}>
                        <div className={`w-5 h-5 bg-white rounded-full shadow mx-0.5 transition-all ${setting.enabled ? 'translate-x-6' : ''}`}></div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button>Save Security Settings</Button>
              </CardContent>
            </Card>
          )}

          {activeSection === 'notifications' && (
            <Card>
              <CardHeader><CardTitle>Notification Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'New client created', email: true, inApp: true },
                  { label: 'Case deadline approaching (48h)', email: true, inApp: true },
                  { label: 'Court date reminder (7 days)', email: true, inApp: true },
                  { label: 'Legal aid claim due', email: true, inApp: true },
                  { label: 'Invoice overdue', email: true, inApp: false },
                  { label: 'Client portal message received', email: false, inApp: true },
                  { label: 'Document signed', email: true, inApp: true },
                  { label: 'New task assigned', email: false, inApp: true },
                ].map((n, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-700">{n.label}</span>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 text-xs text-gray-500">
                        <input type="checkbox" defaultChecked={n.email} className="w-3.5 h-3.5" /> Email
                      </label>
                      <label className="flex items-center gap-2 text-xs text-gray-500">
                        <input type="checkbox" defaultChecked={n.inApp} className="w-3.5 h-3.5" /> In-App
                      </label>
                    </div>
                  </div>
                ))}
                <Button>Save Preferences</Button>
              </CardContent>
            </Card>
          )}

          {activeSection === 'compliance' && (
            <Card>
              <CardHeader><CardTitle>Compliance Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                  Compliance settings affect regulatory obligations under the SRA, GDPR, and UK anti-money laundering regulations. Only a Compliance Officer should modify these settings.
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">Document Retention Period</label>
                    <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                      <option>6 years (standard)</option>
                      <option>7 years (crime/fraud)</option>
                      <option>12 years (property)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700 mb-1.5 block">AML Risk Rating Method</label>
                    <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                      <option>Standard (Low/Medium/High)</option>
                      <option>Enhanced Due Diligence</option>
                    </select>
                  </div>
                </div>
                <Button>Save Compliance Settings</Button>
              </CardContent>
            </Card>
          )}

          {activeSection === 'data' && <DataModeCard />}

          {!['firm', 'billing', 'security', 'notifications', 'compliance', 'data'].includes(activeSection) && (
            <Card>
              <CardContent className="p-10 text-center text-gray-400">
                <Settings size={40} className="mx-auto mb-3 opacity-30" />
                <div className="font-medium">Settings coming soon</div>
                <div className="text-sm mt-1">This section is under development.</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

function DataModeCard() {
  const [mode, setMode] = useState<DataMode>(currentDataMode())
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const canChange = currentAccess().role === 'manager'

  async function applyMode(next: DataMode) {
    setNote('')
    setBusy(true)
    try {
      await api('/api/mode', { method: 'POST', body: JSON.stringify({ mode: next }) })
      setDataMode(next)
      window.location.assign('/settings?section=data')
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'The data mode could not be changed.')
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle>Data mode</CardTitle></CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600">
          Development loads the demonstration clients, matters, time, invoices, legal aid claims, and the sample figures on the other screens.
          Production removes that data so the firm can be tested empty. Sign-in accounts stay in both modes.
        </p>
        <p className="text-sm text-gray-600">
          Current mode: <span className="font-semibold text-gray-900">{mode === 'live' ? 'Production' : 'Development'}</span>
        </p>
        {canChange ? (
          <div className="flex gap-3">
            <Button disabled={busy || mode === 'demo'} onClick={() => { void applyMode('demo') }}>Use development data</Button>
            <Button variant="outline" disabled={busy || mode === 'live'} onClick={() => { void applyMode('live') }}>Clear to production</Button>
          </div>
        ) : (
          <p className="text-sm text-gray-500">A firm administrator can change this mode. Sign in as r.ahmed@nymolaw.co.uk.</p>
        )}
        <p className="text-xs text-gray-400">Switching back to development restores the original demonstration set. Records added during a test are removed.</p>
        {note && <p className="text-sm text-red-600">{note}</p>}
      </CardContent>
    </Card>
  )
}

function Settings({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={className}>
      <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  )
}
