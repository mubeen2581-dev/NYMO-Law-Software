'use client'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { formatCurrency, formatDate } from '@/lib/utils'
import { dashboardStats, monthlyRevenueData, casesByAreaData, mockCases, mockClients } from '@/lib/mockData'
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import {
  Briefcase, Users, Calendar, AlertCircle, CheckSquare, Clock,
  Receipt, Scale, TrendingUp, Activity, ArrowUpRight, ChevronRight,
  Gavel, FileText, AlertTriangle
} from 'lucide-react'
import Link from 'next/link'

function StatCard({ label, value, icon: Icon, color, change, href }: {
  label: string; value: string | number; icon: any; color: string; change?: string; href: string
}) {
  return (
    <Link href={href}>
      <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-all cursor-pointer group">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center`} style={{ background: color + '18' }}>
            <Icon size={18} style={{ color }} />
          </div>
          <ArrowUpRight size={14} className="text-gray-300 group-hover:text-gray-500 transition-colors" />
        </div>
        <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
        <div className="text-sm text-gray-500">{label}</div>
        {change && (
          <div className="mt-2 text-xs font-medium" style={{ color }}>
            {change}
          </div>
        )}
      </div>
    </Link>
  )
}

export default function DashboardPage() {
  const upcomingCases = mockCases.filter(c => c.courtDate).slice(0, 4)
  const recentClients = mockClients.slice(0, 5)

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Alert Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 flex items-center gap-3">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0" />
          <div className="text-sm text-amber-800">
            <strong>4 legal aid claims</strong> are pending submission to the LAA. &nbsp;
            <Link href="/legal-aid" className="underline font-semibold">Review now →</Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          <StatCard label="Active Cases" value={dashboardStats.activeCases} icon={Briefcase} color="#3253b7" change="+3 this week" href="/cases" />
          <StatCard label="New Clients" value={dashboardStats.newClients} icon={Users} color="#10b981" change="This month" href="/clients" />
          <StatCard label="Court Dates" value={dashboardStats.courtDates} icon={Gavel} color="#f59e0b" change="Next 14 days" href="/calendar" />
          <StatCard label="Outstanding Tasks" value={dashboardStats.outstandingTasks} icon={CheckSquare} color="#6366f1" change="Needs attention" href="/calendar" />
          <StatCard label="Legal Aid Pending" value={dashboardStats.legalAidPending} icon={Scale} color="#ef4444" change="Awaiting claim" href="/legal-aid" />
        </div>

        {/* Revenue row */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatCard label="Monthly Revenue" value={formatCurrency(dashboardStats.monthlyRevenue)} icon={TrendingUp} color="#0d1b5c" change="▲ 11% vs last month" href="/reports" />
          <StatCard label="Outstanding Invoices" value={formatCurrency(dashboardStats.outstandingInvoices)} icon={Receipt} color="#d4a822" change="Across 18 invoices" href="/billing" />
          <StatCard label="Upcoming Appointments" value={dashboardStats.upcomingAppointments} icon={Calendar} color="#06b6d4" change="Next 7 days" href="/calendar" />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Monthly Revenue</CardTitle>
                <span className="text-xs text-gray-400">Jun – Nov 2024</span>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={monthlyRevenueData}>
                  <defs>
                    <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0d1b5c" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#0d1b5c" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={v => `£${(v/1000).toFixed(0)}k`} />
                  <Tooltip formatter={(v: number) => [formatCurrency(v), '']} contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="target" stroke="#e5e7eb" strokeWidth={1.5} fill="none" strokeDasharray="4 4" dot={false} name="Target" />
                  <Area type="monotone" dataKey="revenue" stroke="#0d1b5c" strokeWidth={2} fill="url(#rev)" dot={{ fill: '#0d1b5c', r: 3 }} name="Revenue" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Cases by Area */}
          <Card>
            <CardHeader>
              <CardTitle>Cases by Practice Area</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={casesByAreaData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="count">
                    {casesByAreaData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-1.5">
                {casesByAreaData.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ background: item.color }}></div>
                      <span className="text-gray-600">{item.area}</span>
                    </div>
                    <span className="font-medium text-gray-800">{item.count}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Court Dates / Upcoming */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Upcoming Court Dates</CardTitle>
                <Link href="/calendar" className="text-xs text-navy-700 hover:underline flex items-center gap-1">
                  View all <ChevronRight size={12} />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {upcomingCases.map(c => (
                  <Link href="/calendar" key={c.id}>
                    <div className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors">
                      <div className="w-9 h-9 rounded-lg flex flex-col items-center justify-center bg-navy-50 flex-shrink-0">
                        <div className="text-xs font-bold text-navy-900 leading-none">
                          {c.courtDate ? new Date(c.courtDate).getDate() : '—'}
                        </div>
                        <div className="text-xs text-navy-500 leading-none">
                          {c.courtDate ? new Date(c.courtDate).toLocaleString('en-GB', { month: 'short' }) : ''}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{c.title}</div>
                        <div className="text-xs text-gray-500">{c.client} · {c.practiceArea}</div>
                      </div>
                      <Badge variant={statusToBadgeVariant(c.status)}>{c.status}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Clients */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Clients</CardTitle>
                <Link href="/clients" className="text-xs text-navy-700 hover:underline flex items-center gap-1">
                  View all <ChevronRight size={12} />
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {recentClients.map(client => (
                  <Link href="/clients" key={client.id}>
                    <div className="flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0" style={{ background: '#0d1b5c' }}>
                        {client.name.split(' ').map(n => n[0]).join('').slice(0,2)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-900 truncate">{client.name}</div>
                        <div className="text-xs text-gray-500">{client.ref} · {client.cases} case{client.cases !== 1 ? 's' : ''}</div>
                      </div>
                      <Badge variant={statusToBadgeVariant(client.amlStatus)} className="text-xs">{client.amlStatus}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Staff Activity */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Staff Activity – This Week</CardTitle>
              <Link href="/staff" className="text-xs text-navy-700 hover:underline">View all →</Link>
            </div>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={[
                { name: 'Sarah J', hours: 32, cases: 12 },
                { name: 'David C', hours: 28, cases: 9 },
                { name: 'Priya S', hours: 35, cases: 11 },
                { name: 'Michael B', hours: 22, cases: 6 },
                { name: 'Lisa W', hours: 38, cases: 0 },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="hours" name="Hours Logged" fill="#0d1b5c" radius={[4,4,0,0]} />
                <Bar dataKey="cases" name="Active Cases" fill="#d4a822" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
