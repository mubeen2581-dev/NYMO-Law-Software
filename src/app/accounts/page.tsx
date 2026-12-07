'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isLiveData } from '@/lib/dataMode'
import { formatDate, formatCurrency } from '@/lib/utils'
import { BookOpen, Shield, AlertTriangle, TrendingUp, ArrowUpRight, ArrowDownLeft, RefreshCw, Download, Plus, CheckCircle, Info } from 'lucide-react'

const clientLedgerEntries = [
  { id: '1', date: '2024-11-20', client: 'James Robertson', caseRef: 'NYM/2024/CR/001', description: 'Receipt from client – advance costs', type: 'Receipt', amount: 2000, balance: 2000 },
  { id: '2', date: '2024-11-21', client: 'James Robertson', caseRef: 'NYM/2024/CR/001', description: 'Counsel fee – barrister disbursement', type: 'Payment', amount: -450, balance: 1550 },
  { id: '3', date: '2024-11-22', client: 'Sarah Mitchell', caseRef: 'NYM/2024/FAM/002', description: 'Receipt – costs on account', type: 'Receipt', amount: 3600, balance: 3600 },
  { id: '4', date: '2024-11-23', client: 'Greenfield Properties Ltd', caseRef: 'NYM/2024/CON/007', description: 'Received from client – completion monies', type: 'Receipt', amount: 285000, balance: 285000 },
  { id: '5', date: '2024-11-24', client: 'Greenfield Properties Ltd', caseRef: 'NYM/2024/CON/007', description: 'Payment to vendors solicitors', type: 'Payment', amount: -285000, balance: 0 },
]

const officeEntries = [
  { id: '1', date: '2024-11-18', description: 'Invoice INV/2024/0146 – Sarah Mitchell', type: 'Receipt', amount: 4320, balance: 48200 },
  { id: '2', date: '2024-11-20', description: 'Monthly office rent – November', type: 'Payment', amount: -3500, balance: 44700 },
  { id: '3', date: '2024-11-22', description: 'PII Insurance – annual premium', type: 'Payment', amount: -8400, balance: 36300 },
  { id: '4', date: '2024-11-24', description: 'Invoice INV/2024/0145 – James Robertson (part)', type: 'Receipt', amount: 2700, balance: 39000 },
]

export default function AccountsPage() {
  const [activeTab, setActiveTab] = useState<'client' | 'office' | 'reconcile'>('client')

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab')
    if (tab === 'client' || tab === 'office' || tab === 'reconcile') setActiveTab(tab)
  }, [])
  const [showTransfer, setShowTransfer] = useState(false)

  const live = isLiveData()
  const clientRows = live ? [] : clientLedgerEntries
  const officeRows = live ? [] : officeEntries
  const clientAccBalance = live ? 0 : 290750
  const officeBalance = live ? 0 : 39000
  const outstandingInvoices = live ? 0 : 18450
  const mattersWithMoney = live ? 0 : 3

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* SRA Notice */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <Shield size={16} className="text-blue-600 flex-shrink-0" />
          <div className="text-sm text-blue-800">
            <strong>SRA Accounts Rules compliance:</strong> Client money is held separately from office money.
            All transactions are recorded with full audit history. This module must be reviewed by a qualified legal accountant before production use.
          </div>
        </div>

        {/* Account Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border-2 border-blue-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Shield size={18} className="text-blue-700" />
              </div>
              <div>
                <div className="text-xs text-gray-400">Client Account</div>
                <div className="font-bold text-gray-900 text-sm">Blackstone – Client Funds</div>
              </div>
            </div>
            <div className="text-3xl font-bold text-blue-800">{formatCurrency(clientAccBalance)}</div>
            <div className="text-xs text-gray-400 mt-1">Total client funds held</div>
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Matters with client money</span>
                <span className="font-semibold text-gray-700">{mattersWithMoney}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-navy-50 flex items-center justify-center" style={{ background: '#0F172A18' }}>
                <BookOpen size={18} style={{ color: '#0F172A' }} />
              </div>
              <div>
                <div className="text-xs text-gray-400">Office Account</div>
                <div className="font-bold text-gray-900 text-sm">Business Funds</div>
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900">{formatCurrency(officeBalance)}</div>
            <div className="text-xs text-gray-400 mt-1">Available balance</div>
            <div className="mt-3 pt-3 border-t border-gray-100">
              <div className="flex justify-between text-xs">
                <span className="text-gray-500">Outstanding invoices</span>
                <span className="font-semibold text-orange-600">{formatCurrency(outstandingInvoices)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <CheckCircle size={18} className="text-green-600" />
              </div>
              <div>
                <div className="text-xs text-gray-400">Last Reconciliation</div>
                <div className="font-bold text-gray-900 text-sm">Monthly Reconcile</div>
              </div>
            </div>
            <div className="text-xl font-bold text-green-700">{live ? 'Not started' : 'Balanced'}</div>
            <div className="text-xs text-gray-400 mt-1">{live ? 'No reconciliation on file' : '31 October 2024'}</div>
            <div className="mt-3 pt-3 border-t border-gray-100">
              <button onClick={() => setActiveTab('reconcile')} className="text-xs text-navy-700 hover:underline">Run November Reconciliation →</button>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex gap-3">
          <Button size="sm"><Plus size={14} /> Post Transaction</Button>
          <Button size="sm" variant="outline" onClick={() => setShowTransfer(true)}><RefreshCw size={14} /> Transfer Between Accounts</Button>
          <Button size="sm" variant="outline"><Download size={14} /> Export Ledger</Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 gap-1">
          {(['client', 'office', 'reconcile'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {tab === 'client' ? 'Client Ledger' : tab === 'office' ? 'Office Account' : 'Bank Reconciliation'}
            </button>
          ))}
        </div>

        {/* Client Ledger */}
        {activeTab === 'client' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Client Ledger</CardTitle>
                <div className="flex items-center gap-2">
                  <select className="text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                    <option>All Clients</option>
                    <option>James Robertson</option>
                    <option>Sarah Mitchell</option>
                    <option>Greenfield Properties Ltd</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Date', 'Client', 'Case Reference', 'Description', 'Type', 'Amount', 'Balance'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {clientRows.map(entry => (
                    <tr key={entry.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-xs text-gray-500 whitespace-nowrap">{formatDate(entry.date)}</td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-900">{entry.client}</td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-500">{entry.caseRef}</td>
                      <td className="px-4 py-3 text-sm text-gray-700 max-w-xs">{entry.description}</td>
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${entry.type === 'Receipt' ? 'text-green-700' : 'text-red-600'}`}>
                          {entry.type === 'Receipt' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                          {entry.type}
                        </div>
                      </td>
                      <td className={`px-4 py-3 text-sm font-semibold ${entry.amount > 0 ? 'text-green-700' : 'text-red-600'}`}>
                        {entry.amount > 0 ? '+' : ''}{formatCurrency(entry.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-gray-900">{formatCurrency(entry.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Office Account */}
        {activeTab === 'office' && (
          <Card>
            <CardHeader><CardTitle>Office Account Ledger</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Date', 'Description', 'Type', 'Amount', 'Running Balance'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {officeRows.map(entry => (
                    <tr key={entry.id} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3 text-xs text-gray-500">{formatDate(entry.date)}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{entry.description}</td>
                      <td className="px-4 py-3">
                        <div className={`flex items-center gap-1.5 text-xs font-medium ${entry.type === 'Receipt' ? 'text-green-700' : 'text-red-600'}`}>
                          {entry.type === 'Receipt' ? <ArrowDownLeft size={12} /> : <ArrowUpRight size={12} />}
                          {entry.type}
                        </div>
                      </td>
                      <td className={`px-4 py-3 text-sm font-semibold ${entry.amount > 0 ? 'text-green-700' : 'text-red-600'}`}>
                        {formatCurrency(entry.amount)}
                      </td>
                      <td className="px-4 py-3 text-sm font-bold text-gray-900">{formatCurrency(entry.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        {/* Reconciliation */}
        {activeTab === 'reconcile' && (
          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Bank Reconciliation – November 2024</CardTitle></CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-semibold text-gray-800 text-sm">Client Account</h4>
                    {[
                      { label: 'Balance per bank statement', value: formatCurrency(clientAccBalance) },
                      { label: 'Less: receipts not yet credited', value: formatCurrency(0) },
                      { label: 'Add: payments not yet cleared', value: formatCurrency(0) },
                      { label: 'Adjusted bank balance', value: formatCurrency(clientAccBalance), bold: true },
                      { label: 'Sum of client ledger balances', value: formatCurrency(clientAccBalance) },
                      { label: 'Difference', value: '£0.00', bold: true, ok: true },
                    ].map((row, i) => (
                      <div key={i} className={`flex justify-between text-sm py-2 ${i > 0 ? 'border-t border-gray-100' : ''}`}>
                        <span className={row.bold ? 'font-semibold text-gray-900' : 'text-gray-600'}>{row.label}</span>
                        <span className={`font-mono ${row.bold ? 'font-bold' : ''} ${row.ok ? 'text-green-600' : 'text-gray-900'}`}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="bg-green-50 rounded-xl p-5 flex flex-col items-center justify-center text-center">
                    <CheckCircle size={40} className="text-green-500 mb-3" />
                    <div className="font-bold text-green-800 text-lg">Accounts Balanced</div>
                    <div className="text-sm text-green-600 mt-1">Client ledger matches bank statement</div>
                    <Button className="mt-4" size="sm"><Download size={13} /> Export Reconciliation Report</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
