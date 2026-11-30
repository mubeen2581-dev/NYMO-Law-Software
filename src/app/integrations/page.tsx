'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Plug, CheckCircle, AlertCircle, ExternalLink, Settings, Info, Scale, Building2, Mail, Search, Users, BookOpen, Zap } from 'lucide-react'

const integrations = [
  {
    id: 'laa',
    name: 'Legal Aid Agency (LAA)',
    description: 'Submit a Bulk Claim (SaBC) integration for legal aid claim preparation and submission.',
    category: 'Government',
    status: 'Active',
    icon: '⚖️',
    priority: 'Very High',
    features: ['Claim file generation', 'SaBC export format', 'Fee code database', 'Submission tracking'],
    note: 'Phase 1: Claim file generation for LAA portal upload. Direct API submission pending LAA approval.',
  },
  {
    id: 'hmlr',
    name: 'HM Land Registry',
    description: 'Business Gateway integration for property searches, title information and electronic applications.',
    category: 'Government',
    status: 'In Development',
    icon: '🏠',
    priority: 'High',
    features: ['Property searches', 'Title register', 'Official copies', 'Electronic applications'],
    note: 'Business Gateway access requires HMLR business registration and approved credentials.',
  },
  {
    id: 'ms365',
    name: 'Microsoft 365',
    description: 'Outlook email, Teams, Calendar and Word integration for seamless document creation.',
    category: 'Productivity',
    status: 'Active',
    icon: '📧',
    priority: 'High',
    features: ['Outlook email sync', 'Calendar integration', 'Word document generation', 'Email-to-case linking'],
    note: 'Requires Microsoft 365 Business subscription and Azure AD app registration.',
  },
  {
    id: 'google',
    name: 'Google Workspace',
    description: 'Gmail and Google Calendar integration.',
    category: 'Productivity',
    status: 'Available',
    icon: '📅',
    priority: 'Medium',
    features: ['Gmail sync', 'Google Calendar', 'Google Drive documents'],
    note: 'Alternative to Microsoft 365 integration.',
  },
  {
    id: 'companies-house',
    name: 'Companies House',
    description: 'Company searches, director information and company number validation.',
    category: 'Government',
    status: 'Available',
    icon: '🏢',
    priority: 'Medium',
    features: ['Company searches', 'Director information', 'Company number validation', 'Filing history'],
    note: 'Uses the public Companies House API. Free access available.',
  },
  {
    id: 'id-verify',
    name: 'Identity Verification (AML)',
    description: 'Third-party identity and AML screening integration for client onboarding.',
    category: 'Compliance',
    status: 'Active',
    icon: '🔒',
    priority: 'High',
    features: ['ID document checks', 'AML sanctions screening', 'Verification evidence', 'Ongoing monitoring'],
    note: 'Currently integrated with Thirdfort. Alternative providers: Credas, SmartSearch.',
  },
  {
    id: 'xero',
    name: 'Xero',
    description: 'Two-way sync with Xero accounting for office accounts and financial reporting.',
    category: 'Accounting',
    status: 'Available',
    icon: '📊',
    priority: 'Medium',
    features: ['Invoice sync', 'Payment reconciliation', 'Expense management', 'Financial reports'],
    note: 'Note: Client money must not be synced to Xero without specific SRA-compliant configuration.',
  },
  {
    id: 'quickbooks',
    name: 'QuickBooks',
    description: 'QuickBooks accounting integration for financial management.',
    category: 'Accounting',
    status: 'Available',
    icon: '💰',
    priority: 'Low',
    features: ['Invoice export', 'Payment tracking', 'VAT reports'],
    note: 'Available as an alternative to Xero.',
  },
]

function statusColor(status: string) {
  if (status === 'Active') return 'active'
  if (status === 'In Development') return 'info'
  if (status === 'Available') return 'default'
  return 'default'
}

function priorityBadge(priority: string) {
  if (priority === 'Very High') return 'urgent'
  if (priority === 'High') return 'warning'
  return 'default'
}

export default function IntegrationsPage() {
  const [category, setCategory] = useState('all')

  const categories = ['all', 'Government', 'Productivity', 'Compliance', 'Accounting']
  const filtered = category === 'all' ? integrations : integrations.filter(i => i.category === category)

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Active Integrations', value: integrations.filter(i => i.status === 'Active').length, color: '#10b981', icon: CheckCircle },
            { label: 'In Development', value: integrations.filter(i => i.status === 'In Development').length, color: '#6366f1', icon: Zap },
            { label: 'Available to Connect', value: integrations.filter(i => i.status === 'Available').length, color: '#f59e0b', icon: Plug },
            { label: 'Total Integrations', value: integrations.length, color: '#0d1b5c', icon: Plug },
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

        {/* Category Filter */}
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button key={cat} onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${category === cat ? 'text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
              style={category === cat ? { background: '#0d1b5c' } : {}}>
              {cat === 'all' ? 'All Integrations' : cat}
            </button>
          ))}
        </div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(integration => (
            <Card key={integration.id} className="hover:shadow-md transition-all">
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className="text-3xl flex-shrink-0">{integration.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900 text-sm">{integration.name}</h3>
                      <Badge variant={statusColor(integration.status) as any}>{integration.status}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{integration.category}</span>
                      <Badge variant={priorityBadge(integration.priority) as any} className="text-xs">Priority: {integration.priority}</Badge>
                    </div>
                    <p className="text-xs text-gray-500 mb-3">{integration.description}</p>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {integration.features.map(f => (
                        <span key={f} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{f}</span>
                      ))}
                    </div>
                    {integration.note && (
                      <div className="flex items-start gap-1.5 text-xs text-amber-700 bg-amber-50 rounded-lg p-2">
                        <Info size={11} className="flex-shrink-0 mt-0.5" />
                        {integration.note}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  {integration.status === 'Active' ? (
                    <>
                      <Button size="sm" variant="outline"><Settings size={12} /> Configure</Button>
                      <Button size="sm" variant="ghost" className="text-red-500 hover:bg-red-50">Disconnect</Button>
                    </>
                  ) : integration.status === 'Available' ? (
                    <Button size="sm"><Plug size={12} /> Connect</Button>
                  ) : (
                    <Button size="sm" variant="outline" disabled>Coming Soon</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  )
}
