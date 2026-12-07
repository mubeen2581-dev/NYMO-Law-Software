'use client'
import { useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { isLiveData } from '@/lib/dataMode'
import { formatCurrency } from '@/lib/utils'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { BarChart3, Download, FileText, TrendingUp, Users, Scale, Receipt, Filter } from 'lucide-react'

const revenueData = [
  { month: 'May', revenue: 24200, costs: 14800, profit: 9400 },
  { month: 'Jun', revenue: 28400, costs: 16200, profit: 12200 },
  { month: 'Jul', revenue: 31200, costs: 17900, profit: 13300 },
  { month: 'Aug', revenue: 29800, costs: 16500, profit: 13300 },
  { month: 'Sep', revenue: 36500, costs: 20100, profit: 16400 },
  { month: 'Oct', revenue: 38200, costs: 21400, profit: 16800 },
  { month: 'Nov', revenue: 42380, costs: 23100, profit: 19280 },
]

const solicitorData = [
  { name: 'Sarah Johnson', cases: 12, billed: 18420, hours: 142, legalAid: 2 },
  { name: 'David Chen', cases: 9, billed: 14880, hours: 118, legalAid: 1 },
  { name: 'Priya Sharma', cases: 11, billed: 16250, hours: 135, legalAid: 1 },
  { name: 'Michael Brown', cases: 6, billed: 7420, hours: 94, legalAid: 0 },
]

const practiceAreaData = [
  { area: 'Criminal', cases: 12, revenue: 48000, avgValue: 4000, color: '#2563EB' },
  { area: 'Family', cases: 9, revenue: 54000, avgValue: 6000, color: '#2563EB' },
  { area: 'Conveyancing', cases: 11, revenue: 22000, avgValue: 2000, color: '#10b981' },
  { area: 'Immigration', cases: 7, revenue: 26600, avgValue: 3800, color: '#f59e0b' },
  { area: 'Employment', cases: 5, revenue: 27500, avgValue: 5500, color: '#6366f1' },
  { area: 'PI', cases: 3, revenue: 37500, avgValue: 12500, color: '#ec4899' },
]

export default function ReportsPage() {
  const [period, setPeriod] = useState('6months')
  const live = isLiveData()
  const revenue = live ? revenueData.map(row => ({ ...row, revenue: 0, costs: 0, profit: 0 })) : revenueData
  const solicitors = live ? [] : solicitorData
  const areas = live ? [] : practiceAreaData

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            {['1month', '3months', '6months', '12months'].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={`px-3 py-2 text-xs font-medium transition-colors ${period === p ? 'bg-navy-900 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {p === '1month' ? '1M' : p === '3months' ? '3M' : p === '6months' ? '6M' : '12M'}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline"><Filter size={13} /> Filter</Button>
            <Button size="sm" variant="outline"><Download size={13} /> Export PDF</Button>
            <Button size="sm" variant="outline"><FileText size={13} /> Export CSV</Button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Revenue (YTD)', value: formatCurrency(live ? 0 : 230680), change: live ? '£0' : '+18%', icon: TrendingUp, color: '#10b981' },
            { label: 'Total Cases Opened', value: live ? '0' : '64', change: live ? '0' : '+12', icon: BarChart3, color: '#0F172A' },
            { label: 'Legal Aid Claims', value: live ? '0' : '12', change: live ? '£0 value' : '£14,840 value', icon: Scale, color: '#2563EB' },
            { label: 'Outstanding Invoices', value: formatCurrency(live ? 0 : 18450), change: live ? '0 invoices' : '18 invoices', icon: Receipt, color: '#f59e0b' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: s.color + '15' }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
                <span className="text-xs font-medium text-green-600">{s.change}</span>
              </div>
              <div className="text-xl font-bold text-gray-900">{s.value}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Revenue, Costs & Profit</CardTitle>
              <div className="flex gap-3 text-xs">
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-navy-900" style={{ background: '#0F172A' }}></div>Revenue</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-red-400"></div>Costs</div>
                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-green-500"></div>Profit</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `£${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={(v: number) => [formatCurrency(v), '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="revenue" name="Revenue" fill="#0F172A" radius={[4,4,0,0]} />
                <Bar dataKey="costs" name="Costs" fill="#fca5a5" radius={[4,4,0,0]} />
                <Bar dataKey="profit" name="Profit" fill="#10b981" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Two Column */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Solicitor Performance */}
          <Card>
            <CardHeader><CardTitle>Solicitor Performance</CardTitle></CardHeader>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Solicitor', 'Cases', 'Hours', 'Billed'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {solicitors.map((s, i) => (
                    <tr key={i} className="hover:bg-gray-50/70">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: '#0F172A' }}>
                            {s.name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="text-sm font-medium text-gray-900">{s.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm font-semibold text-gray-900">{s.cases}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">{s.hours}h</td>
                      <td className="px-4 py-3 text-sm font-bold text-gray-900">{formatCurrency(s.billed)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Practice Area Revenue */}
          <Card>
            <CardHeader><CardTitle>Revenue by Practice Area</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {areas.map((area, i) => (
                  <div key={i}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: area.color }}></div>
                        <span className="text-sm text-gray-700">{area.area}</span>
                      </div>
                      <div className="text-sm font-bold text-gray-900">{formatCurrency(area.revenue)}</div>
                    </div>
                    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${(area.revenue / 54000) * 100}%`, background: area.color }}></div>
                    </div>
                    <div className="flex justify-between mt-0.5 text-xs text-gray-400">
                      <span>{area.cases} cases</span>
                      <span>Avg {formatCurrency(area.avgValue)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Available Reports */}
        <Card>
          <CardHeader><CardTitle>Available Reports</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                'Active Cases Report', 'Case Profitability', 'Time Recorded (All Staff)', 'Billable Hours Summary',
                'Outstanding Invoices', 'Monthly Revenue', 'Legal Aid Claims', 'Client Account Balances',
                'Staff Performance', 'Practice Area Analysis', 'Case Closure Report', 'Aged Debtors',
              ].map((r, i) => (
                <button key={i} className="flex items-center gap-2 p-3 bg-gray-50 hover:bg-blue-50 hover:text-blue-800 rounded-lg text-left text-sm text-gray-700 transition-colors group">
                  <FileText size={14} className="text-gray-400 group-hover:text-blue-500 flex-shrink-0" />
                  <span className="font-medium">{r}</span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
