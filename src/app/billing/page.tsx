'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { api } from '@/lib/api'
import type { ClientRecord, InvoiceRecord, MatterRecord } from '@/lib/records'
import { formatDate, formatCurrency } from '@/lib/utils'
import { Receipt, DollarSign, AlertCircle, CheckCircle, Plus, Download, Eye, Send, Edit, Printer, TrendingUp } from 'lucide-react'

export default function BillingPage() {
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([])
  const [clients, setClients] = useState<ClientRecord[]>([])
  const [matters, setMatters] = useState<MatterRecord[]>([])
  const [selected, setSelected] = useState<InvoiceRecord | null>(null)
  const [showNew, setShowNew] = useState(false)
  const [filter, setFilter] = useState('all')
  const [invoiceError, setInvoiceError] = useState('')

  useEffect(() => {
    api<InvoiceRecord[]>('/api/invoices').then(setInvoices).catch(() => undefined)
    api<ClientRecord[]>('/api/clients').then(setClients).catch(() => undefined)
    api<MatterRecord[]>('/api/matters').then(setMatters).catch(() => undefined)
    const params = new URLSearchParams(window.location.search)
    const status = params.get('status')
    if (status && ['draft', 'outstanding', 'overdue', 'paid'].includes(status)) setFilter(status)
    if (params.get('new') === '1') setShowNew(true)
  }, [])

  async function createInvoice(status: 'Draft' | 'Outstanding', form: HTMLFormElement) {
    setInvoiceError('')
    const data = new FormData(form)
    const amount = Number(data.get('amount'))
    try {
      const created = await api<InvoiceRecord>('/api/invoices', {
        method: 'POST',
        body: JSON.stringify({
          client: String(data.get('client') || ''),
          caseRef: String(data.get('caseRef') || ''),
          type: String(data.get('type') || 'Invoice'),
          dueDate: String(data.get('dueDate') || ''),
          amount,
          applyVat: data.get('vat') === 'on',
          status,
        }),
      })
      setInvoices(rows => [created, ...rows])
      setShowNew(false)
    } catch (err) {
      setInvoiceError(err instanceof Error ? err.message : 'The invoice could not be saved.')
    }
  }

  const totals = {
    outstanding: invoices.filter(i => i.status === 'Outstanding').reduce((s, i) => s + i.total, 0),
    overdue: invoices.filter(i => i.status === 'Overdue').reduce((s, i) => s + i.total, 0),
    paid: invoices.filter(i => i.status === 'Paid').reduce((s, i) => s + i.total, 0),
  }

  const filtered = filter === 'all' ? invoices : invoices.filter(i => i.status.toLowerCase() === filter)

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Invoiced (Month)', value: formatCurrency(invoices.reduce((s, i) => s + i.total, 0)), icon: Receipt, color: '#0F172A' },
            { label: 'Outstanding', value: formatCurrency(totals.outstanding), icon: DollarSign, color: '#f59e0b' },
            { label: 'Overdue', value: formatCurrency(totals.overdue), icon: AlertCircle, color: '#ef4444' },
            { label: 'Paid', value: formatCurrency(totals.paid), icon: CheckCircle, color: '#10b981' },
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

        {/* Invoices Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <CardTitle>Invoices</CardTitle>
                <div className="flex border border-gray-200 rounded-lg overflow-hidden">
                  {['all', 'draft', 'outstanding', 'overdue', 'paid'].map(s => (
                    <button key={s} onClick={() => setFilter(s)}
                      className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${filter === s ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <Button size="sm" onClick={() => setShowNew(true)}>
                <Plus size={14} /> New Invoice
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {['Invoice No.', 'Client', 'Case', 'Type', 'Amount', 'VAT', 'Total', 'Due Date', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filtered.map(inv => (
                  <tr key={inv.id} className={`hover:bg-gray-50/70 transition-colors ${inv.status === 'Overdue' ? 'bg-red-50/30' : ''}`}>
                    <td className="px-4 py-4 text-xs font-mono font-bold text-navy-900">{inv.ref}</td>
                    <td className="px-4 py-4 text-sm font-medium text-gray-900">{inv.client}</td>
                    <td className="px-4 py-4 text-xs font-mono text-gray-500">{inv.caseRef}</td>
                    <td className="px-4 py-4"><span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{inv.type}</span></td>
                    <td className="px-4 py-4 text-sm text-gray-700">{formatCurrency(inv.amount)}</td>
                    <td className="px-4 py-4 text-sm text-gray-500">{formatCurrency(inv.vat)}</td>
                    <td className="px-4 py-4 text-sm font-bold text-gray-900">{formatCurrency(inv.total)}</td>
                    <td className="px-4 py-4 text-xs text-gray-500">{formatDate(inv.dueDate)}</td>
                    <td className="px-4 py-4"><Badge variant={statusToBadgeVariant(inv.status)}>{inv.status}</Badge></td>
                    <td className="px-4 py-4">
                      <div className="flex gap-1">
                        <button onClick={() => setSelected(inv)} className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Eye size={13} /></button>
                        <button className="p-1.5 rounded text-gray-400 hover:text-navy-700 hover:bg-navy-50"><Download size={13} /></button>
                        {inv.status !== 'Paid' && <button className="p-1.5 rounded text-gray-400 hover:text-green-600 hover:bg-green-50"><Send size={13} /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Invoice View Modal */}
        <Modal open={!!selected} onClose={() => setSelected(null)} title="Invoice" size="lg">
          {selected && (
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#0F172A' }}>
                      <Receipt size={18} className="text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-gray-900 text-xl">NYMO Law</div>
                      <div className="text-xs text-gray-500">Blackstone Solicitors</div>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">{selected.ref}</div>
                  <Badge variant={statusToBadgeVariant(selected.status)} className="mt-1">{selected.status}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div>
                  <div className="text-xs text-gray-400 mb-1">Billed To</div>
                  <div className="font-semibold text-gray-900">{selected.client}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400 mb-1">Invoice Date</div>
                  <div className="text-sm text-gray-700">{formatDate(selected.issuedDate)}</div>
                  <div className="text-xs text-gray-400 mt-2">Due Date</div>
                  <div className="text-sm font-semibold text-gray-700">{formatDate(selected.dueDate)}</div>
                </div>
              </div>

              <table className="w-full mb-6">
                <thead>
                  <tr className="bg-gray-50 rounded-lg">
                    <th className="text-left text-xs font-semibold text-gray-500 px-4 py-3">Description</th>
                    <th className="text-right text-xs font-semibold text-gray-500 px-4 py-3">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-700">Professional fees – {selected.caseRef}</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-900">{formatCurrency(selected.amount)}</td>
                  </tr>
                  <tr className="border-b border-gray-100">
                    <td className="px-4 py-3 text-sm text-gray-500">VAT @ 20%</td>
                    <td className="px-4 py-3 text-sm text-right text-gray-500">{formatCurrency(selected.vat)}</td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="px-4 py-3 font-bold text-gray-900">Total Due</td>
                    <td className="px-4 py-3 text-right font-bold text-xl text-navy-900">{formatCurrency(selected.total)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex gap-3">
                <Button><Download size={14} /> Download PDF</Button>
                <Button variant="outline"><Printer size={14} /> Print</Button>
                {selected.status !== 'Paid' && <Button variant="outline"><Send size={14} /> Send to Client</Button>}
                {selected.status !== 'Paid' && <Button variant="gold" className="ml-auto">Record Payment</Button>}
              </div>
            </div>
          )}
        </Modal>

        {/* New Invoice Modal */}
        <Modal open={showNew} onClose={() => setShowNew(false)} title="Create Invoice" size="lg">
          <form className="p-6 space-y-4" onSubmit={event => { event.preventDefault(); void createInvoice('Outstanding', event.currentTarget) }}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Client</label>
                <select name="client" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  {clients.map(c => <option key={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Case</label>
                <select name="caseRef" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  {matters.map(c => <option key={c.id}>{c.ref}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Billing Type</label>
                <select name="type" className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option>Fixed Fee</option>
                  <option>Time-based (from time entries)</option>
                  <option>Disbursements only</option>
                  <option>Mixed</option>
                </select>
              </div>
              <Input name="dueDate" label="Due Date" type="date" required />
              <Input name="amount" label="Amount (excl. VAT)" type="number" step="0.01" min="0.01" placeholder="0.00" required />
              <div className="flex items-center gap-2 mt-5">
                <input type="checkbox" id="vat" name="vat" className="w-4 h-4" defaultChecked />
                <label htmlFor="vat" className="text-sm text-gray-700">Apply VAT @ 20%</label>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Description</label>
              <textarea name="description" rows={3} placeholder="Professional fees for..." className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none resize-none" />
            </div>
            {invoiceError && <p className="text-sm text-red-600">{invoiceError}</p>}
            <div className="flex gap-3 justify-end">
              <Button type="button" variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button type="button" variant="outline" onClick={event => { const form = event.currentTarget.form; if (form && form.reportValidity()) void createInvoice('Draft', form) }}>Save as Draft</Button>
              <Button type="submit">Create & Send</Button>
            </div>
          </form>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
