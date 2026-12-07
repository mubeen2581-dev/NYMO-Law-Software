'use client'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { isLiveData } from '@/lib/dataMode'
import { formatDate, formatCurrency } from '@/lib/utils'
import { CreditCard, Link, CheckCircle, XCircle, Clock, TrendingUp, Plus, Download, RefreshCw, Send } from 'lucide-react'

const payments = [
  { id: '1', date: '2024-11-22', client: 'Sarah Mitchell', invoice: 'INV/2024/0146', method: 'Card (online)', amount: 4320, status: 'Completed', ref: 'PAY-83921' },
  { id: '2', date: '2024-11-18', client: 'James Robertson', invoice: 'INV/2024/0145', method: 'Bank Transfer', amount: 1350, status: 'Completed', ref: 'PAY-83845' },
  { id: '3', date: '2024-11-15', client: 'Patel & Sons Ltd', invoice: 'INV/2024/0142', method: 'Card (in person)', amount: 1900, status: 'Completed', ref: 'PAY-83720' },
  { id: '4', date: '2024-11-24', client: 'Greenfield Properties Ltd', invoice: 'INV/2024/0148', method: 'Payment Link', amount: 2520, status: 'Pending', ref: 'PAY-84012' },
  { id: '5', date: '2024-11-10', client: 'Emma Thompson', invoice: 'INV/2024/0139', method: 'Card (online)', amount: 720, status: 'Failed', ref: 'PAY-83604' },
]

export default function PaymentsPage() {
  const rows = isLiveData() ? [] : payments
  const received = isLiveData() ? 0 : 7570
  const pending = isLiveData() ? 0 : 2520
  const failed = rows.filter(row => row.status === 'Failed').length
  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Received This Month', value: formatCurrency(received), icon: CheckCircle, color: '#10b981' },
            { label: 'Pending Payments', value: formatCurrency(pending), icon: Clock, color: '#f59e0b' },
            { label: 'Failed Transactions', value: String(failed), icon: XCircle, color: '#ef4444' },
            { label: 'Total Transactions', value: rows.length, icon: CreditCard, color: '#0F172A' },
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

        {/* Payment Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-navy-900 to-navy-800 rounded-xl p-5 text-white col-span-1">
            <div className="text-white/60 text-xs mb-2">Quick Actions</div>
            <h3 className="font-bold text-lg mb-4">Payment Links</h3>
            <p className="text-sm text-white/70 mb-4">Send a secure payment link directly to your client for instant card payment.</p>
            <Button className="bg-gold-500 hover:bg-gold-400 text-white w-full">
              <Link size={14} /> Generate Payment Link
            </Button>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-5 col-span-2">
            <div className="text-sm font-semibold text-gray-800 mb-3">Active Payment Links</div>
            <div className="space-y-3">
              {[
                { client: 'Greenfield Properties Ltd', invoice: 'INV/2024/0148', amount: formatCurrency(2520), created: '24 Nov 2024', expires: '01 Dec 2024' },
                { client: 'Mohammed Al-Hassan', invoice: 'INV/2024/0147', amount: formatCurrency(1110), created: '01 Nov 2024', expires: '30 Nov 2024' },
              ].map((link, i) => (
                <div key={i} className="flex items-center gap-4 bg-gray-50 rounded-lg p-3">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900">{link.client}</div>
                    <div className="text-xs text-gray-400">{link.invoice} · Expires {link.expires}</div>
                  </div>
                  <div className="font-bold text-gray-900 text-sm">{link.amount}</div>
                  <Badge variant="pending">Awaiting</Badge>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline"><Send size={12} /> Resend</Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Transaction History</CardTitle>
              <div className="flex gap-2">
                <Button size="sm" variant="outline"><RefreshCw size={13} /> Refresh</Button>
                <Button size="sm" variant="outline"><Download size={13} /> Export</Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/50">
                  {['Date', 'Client', 'Invoice', 'Payment Method', 'Amount', 'Reference', 'Status'].map(h => (
                    <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {rows.map(p => (
                  <tr key={p.id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(p.date)}</td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-900">{p.client}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-500">{p.invoice}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.method}</td>
                    <td className="px-4 py-3 text-sm font-bold text-gray-900">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-400">{p.ref}</td>
                    <td className="px-4 py-3">
                      <Badge variant={p.status === 'Completed' ? 'active' : p.status === 'Pending' ? 'pending' : 'urgent'}>{p.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
