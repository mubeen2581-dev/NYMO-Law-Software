'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { mockLegalAidCases } from '@/lib/mockData'
import { formatCurrency } from '@/lib/utils'
import {
  Scale, FileText, Send, AlertCircle, CheckCircle, Clock,
  Plus, Download, Upload, ChevronRight, Info, Calculator,
  Search, RefreshCw, Shield
} from 'lucide-react'

const feeCodeSuggestions = [
  { code: 'FGCR1', desc: 'Crime Lower – Standard Fee', scheme: 'Standard Crime', value: '£386.00' },
  { code: 'FGCR2', desc: 'Crime Lower – Enhanced Fee', scheme: 'Standard Crime', value: '£489.00' },
  { code: 'FGEM1', desc: 'Employment – Initial Assessment', scheme: 'Controlled Work', value: '£244.00' },
  { code: 'FGFM1', desc: 'Family – Mediation Initial Meeting', scheme: 'Family Mediation', value: '£98.00' },
  { code: 'FGIM1', desc: 'Immigration – Standard', scheme: 'Immigration', value: '£310.00' },
]

export default function LegalAidPage() {
  const [activeTab, setActiveTab] = useState<'matters' | 'claims' | 'fee-codes' | 'submissions'>('matters')
  const [showClaimModal, setShowClaimModal] = useState(false)
  const [showFeeModal, setShowFeeModal] = useState(false)
  const [claimStep, setClaimStep] = useState(1)
  const [claimFilter, setClaimFilter] = useState('all')
  const [feeEarner, setFeeEarner] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const status = params.get('status')
    if (status) {
      setClaimFilter(status)
      setActiveTab('matters')
    }
    setFeeEarner(params.get('fee') || '')
    if (params.get('new') === '1') setShowClaimModal(true)
  }, [])

  const visibleClaims = mockLegalAidCases.filter(claim => {
    if (feeEarner && claim.solicitor !== feeEarner) return false
    if (claimFilter === 'awaiting') return claim.claimStatus === 'Pending' || claim.claimStatus === 'Draft'
    if (claimFilter === 'submitted') return claim.claimStatus === 'Submitted'
    if (claimFilter === 'rejected') return claim.claimStatus === 'Rejected'
    if (claimFilter === 'payments') return (claim.paymentOutstanding || 0) > 0
    return true
  })

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Alert */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <Info size={16} className="text-blue-600 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            NYMO Law integrates with the <strong>Legal Aid Agency (LAA) Submit a Bulk Claim (SaBC)</strong> service.
            Claims are prepared and validated here, then exported for upload to the LAA portal.
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Active Legal Aid Matters', value: '3', color: '#0F172A', icon: Scale },
            { label: 'Claims in Draft', value: '2', color: '#6366f1', icon: FileText },
            { label: 'Pending Submission', value: '4', color: '#f59e0b', icon: Clock },
            { label: 'Submitted This Month', value: '1', color: '#10b981', icon: CheckCircle },
            { label: 'Rejections', value: '0', color: '#ef4444', icon: AlertCircle },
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
          {(['matters', 'claims', 'fee-codes', 'submissions'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab.replace('-', ' ')}
            </button>
          ))}
        </div>

        {/* Matters Tab */}
        {activeTab === 'matters' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Legal Aid Matters</CardTitle>
                <Button size="sm"><Plus size={14} /> Register New Matter</Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Case Reference', 'Client', 'LAA Reference', 'Category', 'Fee Scheme', 'Fee Code', 'Solicitor', 'Claim Status', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {visibleClaims.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-4 text-xs font-mono text-gray-600">{c.caseRef}</td>
                      <td className="px-4 py-4 text-sm font-medium text-gray-900">{c.client}</td>
                      <td className="px-4 py-4 text-xs font-mono text-blue-600">{c.laaRef}</td>
                      <td className="px-4 py-4 text-xs text-gray-600">{c.category}</td>
                      <td className="px-4 py-4 text-xs text-gray-600">{c.feeScheme}</td>
                      <td className="px-4 py-4">
                        <span className="font-mono text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">{c.feeCode}</span>
                      </td>
                      <td className="px-4 py-4 text-sm text-gray-600">{c.solicitor}</td>
                      <td className="px-4 py-4">
                        <Badge variant={statusToBadgeVariant(c.claimStatus)}>{c.claimStatus}</Badge>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1">
                          <button onClick={() => setShowFeeModal(true)} className="p-1.5 text-xs bg-blue-50 text-blue-700 rounded hover:bg-blue-100">Fee Codes</button>
                          <button onClick={() => setShowClaimModal(true)} className="p-1.5 text-xs bg-navy-50 text-navy-700 rounded hover:bg-navy-100">Prepare Claim</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Claims Tab */}
        {activeTab === 'claims' && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Bulk Claim Preparation (SaBC)</CardTitle>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm"><RefreshCw size={14} /> Validate All</Button>
                    <Button size="sm"><Download size={14} /> Export Claim File</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-xl p-5 text-white mb-5">
                  <div className="flex items-center gap-3 mb-4">
                    <Scale size={20} className="text-gold-400" />
                    <div>
                      <div className="font-bold">November 2024 Bulk Claim</div>
                      <div className="text-sm text-white/70">Legal Aid Agency – Submit a Bulk Claim (SaBC)</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    {[
                      { label: 'Matters in Claim', value: '3' },
                      { label: 'Total Value', value: '£1,724.00' },
                      { label: 'Claim Status', value: 'Draft' },
                      { label: 'Validation', value: '2/3 Ready' },
                    ].map((item, i) => (
                      <div key={i} className="bg-white/10 rounded-lg p-3">
                        <div className="text-white/60 text-xs mb-1">{item.label}</div>
                        <div className="font-bold text-lg">{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {mockLegalAidCases.map((c, i) => (
                    <div key={c.id} className="border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${i === 1 ? 'bg-yellow-100' : 'bg-green-100'}`}>
                        {i === 1 ? <AlertCircle size={15} className="text-yellow-600" /> : <CheckCircle size={15} className="text-green-600" />}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-gray-900">{c.client}</div>
                        <div className="text-xs text-gray-500">{c.caseRef} · {c.category} · {c.feeCode}</div>
                      </div>
                      <div className="text-sm font-semibold text-gray-800">£{(386 + i * 50).toFixed(2)}</div>
                      <Badge variant={i === 1 ? 'warning' : 'active'}>{i === 1 ? 'Needs Review' : 'Ready'}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Fee Codes Tab */}
        {activeTab === 'fee-codes' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Legal Aid Fee Code Database</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input placeholder="Search fee codes..." className="pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-navy-500 w-52" />
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Fee Code', 'Description', 'Fee Scheme', 'Standard Value', 'Version', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {feeCodeSuggestions.map((fc, i) => (
                    <tr key={i} className="hover:bg-gray-50/70">
                      <td className="px-4 py-4"><span className="font-mono text-sm font-bold text-navy-900">{fc.code}</span></td>
                      <td className="px-4 py-4 text-sm text-gray-700">{fc.desc}</td>
                      <td className="px-4 py-4"><span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">{fc.scheme}</span></td>
                      <td className="px-4 py-4 text-sm font-semibold text-gray-800">{fc.value}</td>
                      <td className="px-4 py-4 text-xs text-gray-400">v2024.2</td>
                      <td className="px-4 py-4">
                        <button className="text-xs text-navy-700 hover:underline">Use Code</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Submissions Tab */}
        {activeTab === 'submissions' && (
          <Card>
            <CardHeader><CardTitle>Submission History</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { month: 'October 2024', matters: 5, value: '£2,840.00', status: 'Paid', date: '01 Nov 2024' },
                  { month: 'September 2024', matters: 4, value: '£2,210.00', status: 'Paid', date: '01 Oct 2024' },
                  { month: 'August 2024', matters: 3, value: '£1,540.00', status: 'Paid', date: '03 Sep 2024' },
                ].map((sub, i) => (
                  <div key={i} className="border border-gray-200 rounded-xl p-4 flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <CheckCircle size={18} className="text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 text-sm">{sub.month} Bulk Claim</div>
                      <div className="text-xs text-gray-500">{sub.matters} matters · Submitted {sub.date}</div>
                    </div>
                    <div className="font-bold text-gray-900">{sub.value}</div>
                    <Badge variant="active">{sub.status}</Badge>
                    <Button variant="outline" size="sm"><Download size={12} /> Download</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Claim Preparation Modal */}
        <Modal open={showClaimModal} onClose={() => { setShowClaimModal(false); setClaimStep(1) }} title="Prepare Legal Aid Claim" size="lg">
          <div className="p-6">
            {/* Steps */}
            <div className="flex items-center gap-2 mb-6">
              {['Matter Details', 'Fee Codes', 'Disbursements', 'Validate & Generate'].map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i + 1 <= claimStep ? 'bg-navy-900 text-white' : 'bg-gray-100 text-gray-400'}`}>
                    {i + 1}
                  </div>
                  <span className={`text-xs ${i + 1 === claimStep ? 'font-semibold text-gray-900' : 'text-gray-400'}`}>{step}</span>
                  {i < 3 && <ChevronRight size={12} className="text-gray-300" />}
                </div>
              ))}
            </div>

            {claimStep === 1 && (
              <div className="space-y-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-gray-400">Client:</span> <strong>James Robertson</strong></div>
                    <div><span className="text-gray-400">LAA Ref:</span> <strong>LAA/2024/00123</strong></div>
                    <div><span className="text-gray-400">Category:</span> <strong>Crime Lower</strong></div>
                    <div><span className="text-gray-400">Fee Scheme:</span> <strong>Standard Fee</strong></div>
                  </div>
                </div>
                <Input label="Matter Start Date" type="date" defaultValue="2024-01-20" />
                <Input label="Counsel Instructed?" type="text" placeholder="Name of counsel (if applicable)" />
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-1.5 block">Outcome</label>
                  <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                    <option>Not Yet Concluded</option>
                    <option>Guilty Plea</option>
                    <option>Not Guilty</option>
                    <option>Case Discontinued</option>
                    <option>Committal to Crown Court</option>
                  </select>
                </div>
              </div>
            )}

            {claimStep === 2 && (
              <div className="space-y-4">
                <div className="bg-blue-50 rounded-xl p-4 text-sm text-blue-800">
                  <strong>AI Suggested Fee Code:</strong> FGCR1 – Crime Lower Standard Fee (£386.00)
                  <div className="text-xs mt-1 text-blue-600">Based on: Criminal Law · Standard Crime · Magistrates Court</div>
                </div>
                <div className="space-y-2">
                  {feeCodeSuggestions.slice(0, 3).map((fc, i) => (
                    <label key={i} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                      <input type="radio" name="feecode" defaultChecked={i === 0} className="accent-navy-900" />
                      <div className="flex-1">
                        <div className="text-sm font-semibold">{fc.code} – {fc.desc}</div>
                        <div className="text-xs text-gray-400">{fc.scheme}</div>
                      </div>
                      <div className="font-bold text-gray-900">{fc.value}</div>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {claimStep === 3 && (
              <div className="space-y-4">
                <div className="text-sm text-gray-700">Add any disbursements incurred during the matter:</div>
                <div className="space-y-3">
                  {['Counsel Fees', 'Expert Witness', 'Court Fees', 'Travel', 'Other'].map(type => (
                    <div key={type} className="flex items-center gap-3">
                      <span className="text-sm text-gray-600 w-32">{type}</span>
                      <input type="number" placeholder="£0.00" className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-navy-500" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {claimStep === 4 && (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle size={16} className="text-green-600" />
                    <span className="text-sm font-semibold text-green-800">Claim validated – ready for export</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-gray-500">Fee Code:</span> <strong>FGCR1</strong></div>
                    <div><span className="text-gray-500">Standard Fee:</span> <strong>£386.00</strong></div>
                    <div><span className="text-gray-500">Disbursements:</span> <strong>£0.00</strong></div>
                    <div><span className="text-gray-500">Total Claim:</span> <strong>£386.00</strong></div>
                  </div>
                </div>
                <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-500">
                  This claim will be included in the next monthly SaBC bulk claim export.
                  The exported file can be uploaded directly to the LAA SaBC portal.
                </div>
              </div>
            )}

            <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-gray-100">
              {claimStep > 1 && <Button variant="outline" onClick={() => setClaimStep(c => c - 1)}>Back</Button>}
              {claimStep < 4 ? (
                <Button onClick={() => setClaimStep(c => c + 1)}>Continue</Button>
              ) : (
                <Button onClick={() => setShowClaimModal(false)}><Download size={14} /> Add to Bulk Claim</Button>
              )}
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
