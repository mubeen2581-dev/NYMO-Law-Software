'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bar, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { FileText, Mail, Receipt } from 'lucide-react'
import { TopNavbar } from '@/components/matters/TopNavbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { formatCurrency } from '@/lib/utils'
import {
  DASH_AREAS, DASH_RANGES, DASH_STAFF, getDashboard,
  type ActivityItem, type DashArea, type DashRange, type DashStaff, type DashboardSnapshot,
} from '@/data/mockDashboard'

type View = 'Manager Overview' | 'Financial & WIP' | 'Matter Analytics'

const VIEWS: View[] = ['Manager Overview', 'Financial & WIP', 'Matter Analytics']

export function FirmDashboard() {
  const router = useRouter()
  const [range, setRange] = useState<DashRange>('Financial Year to Date')
  const [staff, setStaff] = useState<DashStaff>('All Staff')
  const [area, setArea] = useState<DashArea>('All Areas')
  const [view, setView] = useState<View>('Manager Overview')
  const [debtBucket, setDebtBucket] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const data = useMemo(() => getDashboard(range, staff, area), [range, staff, area])

  function openMatter(id: string) {
    router.push(`/cases?matter=${id}`)
  }

  const invoices = debtBucket ? data.invoices.filter(i => i.bucket === debtBucket) : data.invoices

  return (
    <div className="h-screen flex bg-[#F8FAFC] text-gray-800 overflow-hidden" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
      <TopNavbar query={query} onQuery={setQuery} onCreate={() => router.push('/cases?new=1')} />
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="px-4 py-3 flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-[16px] font-semibold text-[#0F172A]">Firm & Practice Dashboard</h1>
            <div className="flex gap-1 mt-1">
              {VIEWS.map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-2.5 h-7 rounded text-[12px] ${view === v ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#E2E8F0] text-slate-600'}`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
          <div className="ml-auto flex flex-wrap gap-2">
            <Filter label="Date range" value={range} options={DASH_RANGES} onChange={v => setRange(v as DashRange)} />
            <Filter label="Staff / fee earner" value={staff} options={DASH_STAFF} onChange={v => setStaff(v as DashStaff)} />
            <Filter label="Practice area" value={area} options={DASH_AREAS} onChange={v => setArea(v as DashArea)} />
          </div>
        </div>

        <div className="px-4 pb-6 space-y-3">
          <div className="grid grid-cols-4 gap-3">
            <Kpi label="Active Matters" value={String(data.activeMatters)} trend={data.activeTrend} foot={`${data.opened} opened in this period`} />
            <Kpi label="Unbilled WIP" value={formatCurrency(data.wip)} trend={data.wipTrend} foot={`${data.billableHours} billable hours logged`} />
            <Kpi label="Unpaid Invoices" value={formatCurrency(data.debtors)} trend={data.debtorTrend} foot={`${data.overdueCount} overdue`} alert />
            <Kpi label="Trust / Client Account" value={formatCurrency(data.trust)} trend={data.trustTrend} foot={`${data.trustLedgers} active trust ledgers`} />
          </div>

          {view === 'Manager Overview' && <Overview data={data} onOpen={openMatter} debtBucket={debtBucket} setDebtBucket={setDebtBucket} invoices={invoices} done={done} setDone={setDone} />}
          {view === 'Financial & WIP' && <Financial data={data} onOpen={openMatter} debtBucket={debtBucket} setDebtBucket={setDebtBucket} invoices={invoices} />}
          {view === 'Matter Analytics' && <Analytics data={data} onOpen={openMatter} />}
        </div>
      </div>
      </div>
    </div>
  )
}

function Overview({
  data, onOpen, debtBucket, setDebtBucket, invoices, done, setDone,
}: {
  data: DashboardSnapshot
  onOpen: (id: string) => void
  debtBucket: string | null
  setDebtBucket: (k: string | null) => void
  invoices: DashboardSnapshot['invoices']
  done: string[]
  setDone: (ids: string[]) => void
}) {
  return (
    <>
      <div className="grid grid-cols-5 gap-3">
        <Card title="Monthly fees & matters" className="col-span-3">
          <FeesChart data={data} />
        </Card>
        <Card title="Billable ratio" className="col-span-2">
          <BillableDonut ratio={data.billableRatio} />
        </Card>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Card title="Aged WIP">
          <WipBars buckets={data.wipAging} />
        </Card>
        <Card title="Aged debtors">
          <DebtorList buckets={data.debtorAging} active={debtBucket} onPick={setDebtBucket} invoices={invoices} onOpen={onOpen} />
        </Card>
        <Card title="Matters by practice area">
          <AreaBars areas={data.areas} />
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card title="Recent matter activity">
          <ActivityFeed items={data.activity} onOpen={onOpen} />
        </Card>
        <Card title="Upcoming critical dates & tasks">
          <DateList items={data.dates} done={done} onToggle={id => setDone(done.includes(id) ? done.filter(x => x !== id) : [...done, id])} onOpen={onOpen} />
        </Card>
      </div>
    </>
  )
}

function Financial({
  data, onOpen, debtBucket, setDebtBucket, invoices,
}: {
  data: DashboardSnapshot
  onOpen: (id: string) => void
  debtBucket: string | null
  setDebtBucket: (k: string | null) => void
  invoices: DashboardSnapshot['invoices']
}) {
  return (
    <>
      <Card title="Fees billed and collected">
        <FeesChart data={data} />
      </Card>
      <div className="grid grid-cols-2 gap-3">
        <Card title="Aged WIP">
          <WipBars buckets={data.wipAging} />
        </Card>
        <Card title="Aged debtors">
          <DebtorList buckets={data.debtorAging} active={debtBucket} onPick={setDebtBucket} invoices={invoices} onOpen={onOpen} />
        </Card>
      </div>
      <Card title="Fees — current period vs last year">
        <table className="w-full text-[12px]">
          <thead className="text-left text-[11px] uppercase text-white bg-[#0F172A]">
            <tr>
              {['', 'Fees billed', 'Last year', 'Variance', 'Fees collected', 'Last year'].map(h => (
                <th key={h || 'm'} className="px-3 py-1.5 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.yearRows.map(row => (
              <tr key={row.label} className="border-b border-[#E2E8F0]">
                <td className="px-3 py-1.5 font-medium text-[#0F172A]">{row.label}</td>
                <td className="px-3 py-1.5">{formatCurrency(row.feesBilled)}</td>
                <td className="px-3 py-1.5 text-slate-500">{formatCurrency(row.lastYear)}</td>
                <td className="px-3 py-1.5">{formatCurrency(row.feesBilled - row.lastYear)}</td>
                <td className="px-3 py-1.5">{formatCurrency(row.collected)}</td>
                <td className="px-3 py-1.5 text-slate-500">{formatCurrency(row.collectedLast)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}

function Analytics({ data, onOpen }: { data: DashboardSnapshot; onOpen: (id: string) => void }) {
  return (
    <>
      <div className="grid grid-cols-5 gap-3">
        <Card title="Matters opened" className="col-span-3">
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={data.months}>
                <CartesianGrid stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={{ fontSize: 11 }} />
                <Bar dataKey="opened" name="New matters" fill="#0F172A" radius={[2, 2, 0, 0]} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title="Billable ratio" className="col-span-2">
          <BillableDonut ratio={data.billableRatio} />
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card title="Matters by practice area">
          <AreaBars areas={data.areas} />
        </Card>
        <Card title="Matter activity">
          <table className="w-full text-[12px]">
            <thead className="text-left text-[11px] uppercase text-slate-500">
              <tr>{['Matter type', 'Avg days', 'Accrued', 'Time / fee'].map(h => <th key={h} className="px-2 py-1 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {data.matrix.map(row => (
                <tr key={row.type} className="border-t border-[#E2E8F0]">
                  <td className="px-2 py-1.5">{row.type}</td>
                  <td className="px-2 py-1.5">{row.days}</td>
                  <td className="px-2 py-1.5">{formatCurrency(row.accrued)}</td>
                  <td className="px-2 py-1.5">{formatCurrency(row.timeFee)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
      <Card title="Recent matter activity">
        <ActivityFeed items={data.activity} onOpen={onOpen} />
      </Card>
    </>
  )
}

function Card({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`bg-white border border-[#E2E8F0] rounded-md ${className}`}>
      <header className="px-4 pt-3 pb-2 text-[13px] font-semibold text-[#0F172A]">{title}</header>
      <div className="px-4 pb-4">{children}</div>
    </section>
  )
}

function Kpi({ label, value, trend, foot, alert }: { label: string; value: string; trend: number; foot: string; alert?: boolean }) {
  const up = trend >= 0
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-md px-4 py-3">
      <div className="text-[12px] text-slate-500">{label}</div>
      <div className="text-[22px] font-semibold text-[#0F172A] leading-tight mt-1">{value}</div>
      <div className={`text-[11px] mt-1 ${up ? 'text-[#319795]' : 'text-[#ED8936]'}`}>
        {up ? '+' : ''}{trend.toFixed(1)}% vs last month
      </div>
      <div className={`text-[11px] mt-2 ${alert ? 'text-red-600 font-medium' : 'text-slate-500'}`}>{foot}</div>
    </section>
  )
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <label className="text-[11px] text-slate-500">
      {label}
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className="mt-0.5 block h-8 min-w-[140px] border border-[#E2E8F0] rounded bg-white px-2 text-[12px] text-gray-800">
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  )
}

function FeesChart({ data }: { data: DashboardSnapshot }) {
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data.months}>
          <CartesianGrid stroke="#E2E8F0" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={48} tickFormatter={n => `${Math.round(n / 1000)}k`} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={24} />
          <Tooltip contentStyle={{ fontSize: 11 }} formatter={(value: number, name: string) => name === 'New matters' ? value : formatCurrency(value)} />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar yAxisId="left" dataKey="billed" name="Fees billed" fill="#0F172A" radius={[2, 2, 0, 0]} />
          <Bar yAxisId="left" dataKey="collected" name="Payments collected" fill="#319795" radius={[2, 2, 0, 0]} />
          <Line yAxisId="right" dataKey="opened" name="New matters" stroke="#2563EB" strokeWidth={2} dot={{ r: 3, fill: '#2563EB' }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

function BillableDonut({ ratio }: { ratio: number }) {
  const slices = [
    { name: 'Billable', value: ratio, color: '#0F172A' },
    { name: 'Non-billable', value: 100 - ratio, color: '#CBD5E1' },
  ]
  return (
    <div className="h-[260px] relative">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={slices} dataKey="value" innerRadius={68} outerRadius={90} paddingAngle={2} stroke="none">
            {slices.map(s => <Cell key={s.name} fill={s.color} />)}
          </Pie>
          <Tooltip contentStyle={{ fontSize: 11 }} formatter={(v: number) => `${v}%`} />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <div className="text-[22px] font-semibold text-[#0F172A]">{ratio}%</div>
        <div className="text-[11px] text-slate-500">Billable</div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-4 text-[11px] text-slate-600">
        <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-[#0F172A]" /> Billable</span>
        <span className="flex items-center gap-1"><i className="w-2 h-2 rounded-sm bg-[#CBD5E1]" /> Non-billable</span>
      </div>
    </div>
  )
}

function WipBars({ buckets }: { buckets: DashboardSnapshot['wipAging'] }) {
  const max = Math.max(...buckets.map(b => b.amount), 1)
  return (
    <div className="space-y-2.5">
      {buckets.map(b => (
        <div key={b.label}>
          <div className="flex justify-between text-[12px] mb-1">
            <span className="text-slate-600">{b.label}</span>
            <span className="font-medium text-[#0F172A]">{formatCurrency(b.amount)}</span>
          </div>
          <div className="h-2.5 bg-[#F8FAFC] rounded-sm overflow-hidden">
            <div className="h-full rounded-sm" style={{ width: `${(b.amount / max) * 100}%`, background: b.label.startsWith('90') ? '#DC2626' : '#2563EB' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function DebtorList({
  buckets, active, onPick, invoices, onOpen,
}: {
  buckets: DashboardSnapshot['debtorAging']
  active: string | null
  onPick: (k: string | null) => void
  invoices: DashboardSnapshot['invoices']
  onOpen: (id: string) => void
}) {
  return (
    <div>
      {buckets.map(b => (
        <button
          key={b.label}
          onClick={() => onPick(active === b.key ? null : b.key)}
          className={`w-full flex items-center justify-between px-2 py-1.5 text-[12px] rounded ${active === b.key ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'}`}
        >
          <span className={b.label.startsWith('90') ? 'text-red-600 font-medium' : 'text-slate-700'}>{b.label}</span>
          <span className="font-medium text-[#0F172A]">{formatCurrency(b.amount)}</span>
        </button>
      ))}
      <div className="mt-2 border-t border-[#E2E8F0] pt-2 space-y-1 max-h-28 overflow-auto">
        {invoices.map(inv => (
          <button key={inv.id} onClick={() => onOpen(inv.matterId)} className="w-full text-left text-[11px] text-slate-600 hover:text-[#0F172A] flex justify-between gap-2">
            <span><span className="font-medium text-[#0F172A]">{inv.matterNo}</span> {inv.number}</span>
            <span>{formatCurrency(inv.amount)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function AreaBars({ areas }: { areas: DashboardSnapshot['areas'] }) {
  return (
    <div className="space-y-3">
      {areas.map(a => (
        <div key={a.area}>
          <div className="flex justify-between text-[12px] mb-1">
            <span>{a.area}</span>
            <span className="text-slate-500">{a.count} · {a.share}%</span>
          </div>
          <div className="h-2 bg-[#F8FAFC] rounded-sm overflow-hidden">
            <div className="h-full bg-[#0F172A] rounded-sm" style={{ width: `${a.share}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

const kindIcon = { docx: FileText, pdf: FileText, email: Mail, invoice: Receipt }

function ActivityFeed({ items, onOpen }: { items: ActivityItem[]; onOpen: (id: string) => void }) {
  return (
    <ul className="max-h-64 overflow-auto divide-y divide-[#E2E8F0]">
      {items.map(item => {
        const Icon = kindIcon[item.kind]
        return (
          <li key={item.id} className="flex items-center gap-2 py-1.5 text-[12px]">
            <Icon size={14} className={item.kind === 'pdf' ? 'text-red-600' : item.kind === 'email' ? 'text-sky-600' : 'text-[#2563EB]'} />
            <button onClick={() => onOpen(item.matterId)} className="font-semibold text-[#0F172A] hover:underline whitespace-nowrap">{item.matterNo}</button>
            <span className="text-slate-700 truncate flex-1">{item.description}</span>
            <span className="w-6 h-6 rounded-full bg-slate-100 text-[10px] font-semibold text-[#0F172A] flex items-center justify-center">{item.initials}</span>
            <span className="text-[11px] text-slate-400 whitespace-nowrap">{item.time}</span>
          </li>
        )
      })}
    </ul>
  )
}

function DateList({
  items, done, onToggle, onOpen,
}: {
  items: DashboardSnapshot['dates']
  done: string[]
  onToggle: (id: string) => void
  onOpen: (id: string) => void
}) {
  const pill: Record<string, string> = {
    'Due Today': 'bg-amber-50 text-amber-700',
    Upcoming: 'bg-[#EFF6FF] text-[#0F172A]',
    Overdue: 'bg-red-50 text-red-700',
  }
  return (
    <ul className="max-h-64 overflow-auto divide-y divide-[#E2E8F0]">
      {items.map(item => (
        <li key={item.id} className={`flex items-center gap-2 py-1.5 text-[12px] ${done.includes(item.id) ? 'opacity-50' : ''}`}>
          <input aria-label={`Complete ${item.title}`} type="checkbox" checked={done.includes(item.id)} onChange={() => onToggle(item.id)} />
          <button onClick={() => onOpen(item.matterId)} className="font-semibold text-[#0F172A] hover:underline">{item.matterNo}</button>
          <span className={`flex-1 truncate ${done.includes(item.id) ? 'line-through' : ''}`}>{item.title}</span>
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap ${pill[item.priority]}`}>{item.priority}</span>
        </li>
      ))}
    </ul>
  )
}
