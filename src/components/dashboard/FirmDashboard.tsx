'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Bar, CartesianGrid, Cell, ComposedChart, Legend, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { FileText, Mail, Receipt } from 'lucide-react'
import { TopNavbar } from '@/components/matters/TopNavbar'
import { Sidebar } from '@/components/layout/Sidebar'
import { currentAccess, type Access } from '@/lib/access'
import { isLiveData } from '@/lib/dataMode'
import { formatCurrency } from '@/lib/utils'
import { mockMatters } from '@/data/mockMatters'
import { loadState } from '@/lib/legal-aid/store'
import type { SabcState } from '@/lib/legal-aid/types'
import {
  CLIENT_ACCOUNT, DASH_AREAS, DASH_RANGES, DASH_STAFF, emptyDashboard, getAlerts, getDashboard, legalAidSummary,
  type ActivityItem, type DashArea, type DashRange, type DashStaff, type DashboardSnapshot,
} from '@/data/mockDashboard'

type View = 'Manager Overview' | 'My Work' | 'Financial & WIP' | 'Matter Analytics'

const VIEWS: View[] = ['Manager Overview', 'My Work', 'Financial & WIP', 'Matter Analytics']

function summariseLegalAid(state: SabcState) {
  const latest = new Map<string, SabcState['submissions'][number]>()
  for (const submission of state.submissions) {
    for (const claimId of submission.claimIds) latest.set(claimId, submission)
  }
  const awaiting = state.claims.filter(claim => {
    if (!claim.included) return false
    const result = latest.get(claim.id)
    return !result || result.status === 'rejected'
  }).length
  const submitted = state.submissions.filter(row => row.status === 'accepted' || row.status === 'accepted-with-warnings').length
  const rejected = state.submissions.filter(row => row.status === 'rejected').length
  const outstanding = state.submissions.reduce((sum, row) => {
    if (row.status === 'rejected' || row.paymentStatus === 'paid' || row.paymentStatus === 'reconciled') return sum
    return sum + (row.reportedValue || 0)
  }, 0)
  return { awaiting, submitted, rejected, outstanding }
}

const AREA_LINK: Record<string, string> = {
  Conveyancing: 'Conveyancing',
  'Family Law': 'Family Law',
  Litigation: 'Litigation',
  Commercial: 'Corporate',
  'Wills & Estates': 'Probate',
}

export function FirmDashboard() {
  const router = useRouter()
  const [access, setAccess] = useState<Access | null>(null)
  const [range, setRange] = useState<DashRange>('Financial Year to Date')
  const [staff, setStaff] = useState<DashStaff>('All Staff')
  const [area, setArea] = useState<DashArea>('All Areas')
  const [view, setView] = useState<View>('Manager Overview')
  const [debtBucket, setDebtBucket] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [aidLive, setAidLive] = useState<{ awaiting: number; submitted: number; rejected: number; outstanding: number } | null>(null)

  useEffect(() => {
    const user = currentAccess()
    setAccess(user)
    if (!user.firmWide) {
      setView('My Work')
      if ((DASH_STAFF as readonly string[]).includes(user.name)) setStaff(user.name as DashStaff)
    }
    if (user.legalAid) {
      loadState().then(state => setAidLive(summariseLegalAid(state))).catch(() => setAidLive(null))
    }
  }, [])

  const data = useMemo(() => (isLiveData() ? emptyDashboard() : getDashboard(range, staff, area)), [range, staff, area])
  const aid = useMemo(() => aidLive || (isLiveData() ? { awaiting: 0, submitted: 0, rejected: 0, outstanding: 0 } : legalAidSummary(staff)), [aidLive, staff])
  const alerts = useMemo(() => (isLiveData() ? [] : getAlerts(staff)), [staff])
  const fee = staff === 'All Staff' ? '' : staff
  const account = isLiveData() ? { ...CLIENT_ACCOUNT, status: 'Reconciled' as const, discrepancy: 0, items: [] } : CLIENT_ACCOUNT
  const mine = useMemo(() => {
    if (isLiveData()) return []
    const person = access && !access.firmWide ? access.name : staff === 'All Staff' ? null : staff
    return mockMatters.filter(m => m.status !== 'Closed' && (!person || m.responsible === person))
  }, [access, staff])

  function openMatter(id: string) {
    router.push(`/cases?matter=${id}`)
  }

  function casesHref(extra?: Record<string, string>) {
    const q = new URLSearchParams(extra)
    if (fee) q.set('fee', fee)
    const text = q.toString()
    return text ? `/cases?${text}` : '/cases'
  }

  const invoices = debtBucket ? data.invoices.filter(i => i.bucket === debtBucket) : data.invoices
  const user = access
  const actions = [
    user?.createClient && { label: 'New Client', href: '/clients?new=1' },
    user?.createMatter && { label: 'New Matter', href: '/cases?new=1' },
    user?.recordTime && { label: 'Record Time', href: fee ? `/time-recording?new=1&fee=${encodeURIComponent(fee)}` : '/time-recording?new=1' },
    user?.createInvoice && { label: 'Create Invoice', href: '/billing?new=1' },
    user?.legalAid && { label: 'New Legal Aid Claim', href: '/legal-aid?new=1' },
  ].filter(Boolean) as { label: string; href: string }[]

  return (
    <div className="h-screen flex bg-[#F8FAFC] text-gray-800 overflow-hidden" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col">
      <TopNavbar query={query} onQuery={setQuery} onCreate={() => router.push(user?.createMatter ? '/cases?new=1' : '/cases')} />
      <div className="flex-1 min-h-0 overflow-auto">
        <div className="px-4 py-3 flex flex-wrap items-center gap-3">
          <div>
            <h1 className="text-[16px] font-semibold text-[#0F172A]">Firm & Practice Dashboard</h1>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {user ? (user.firmWide ? `${user.roleLabel} · firm-wide figures` : `${user.name} · your matters and tasks`) : 'Loading your workspace'}
            </p>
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
            <Filter label="Staff / fee earner" value={staff} options={user?.firmWide ? DASH_STAFF : [staff]} onChange={v => setStaff(v as DashStaff)} disabled={!user?.firmWide} />
            <Filter label="Practice area" value={area} options={DASH_AREAS} onChange={v => setArea(v as DashArea)} />
          </div>
        </div>

        <div className="px-4 pb-6 space-y-3">
          {actions.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {actions.map(action => (
                <button
                  key={action.label}
                  onClick={() => router.push(action.href)}
                  className="px-2.5 h-7 rounded text-[12px] bg-white border border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]"
                >
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {alerts.length > 0 && <AlertStrip alerts={alerts} onOpen={href => router.push(href)} />}

          <div className="grid grid-cols-4 gap-3">
            <Kpi label="Active Matters" value={String(data.activeMatters)} trend={data.activeTrend} foot={`${data.opened} opened in this period`} onClick={() => router.push(casesHref({ open: '1' }))} />
            <Kpi label="Unbilled WIP" value={formatCurrency(data.wip)} trend={data.wipTrend} foot={`${data.billableHours} billable hours logged`} onClick={() => router.push(fee ? `/time-recording?unbilled=1&fee=${encodeURIComponent(fee)}` : '/time-recording?unbilled=1')} />
            <Kpi label="Unpaid Invoices" value={formatCurrency(data.debtors)} trend={data.debtorTrend} foot={`${data.overdueCount} overdue`} alert onClick={() => router.push('/billing?status=outstanding')} />
            <Kpi
              label="Trust / Client Account"
              value={user?.viewAccounts ? formatCurrency(data.trust) : 'Restricted'}
              trend={data.trustTrend}
              hideTrend={!user?.viewAccounts}
              foot={user?.viewAccounts ? `${account.status} · last reconciled ${account.lastReconciled}` : 'Accounts permission required'}
              alert={!!user?.viewAccounts && account.status === 'Discrepancy'}
              onClick={user?.viewAccounts ? () => router.push('/accounts?tab=client') : undefined}
            />
          </div>

          {view === 'Manager Overview' && (
            <Overview
              data={data}
              aid={aid}
              account={account}
              showAccounts={!!user?.viewAccounts}
              onOpen={openMatter}
              onGo={href => router.push(href)}
              debtBucket={debtBucket}
              setDebtBucket={setDebtBucket}
              invoices={invoices}
              done={done}
              setDone={setDone}
              fee={fee}
            />
          )}
          {view === 'My Work' && <MyWork matters={mine} dates={data.dates} onOpen={openMatter} onGo={href => router.push(href)} done={done} setDone={setDone} fee={fee} />}
          {view === 'Financial & WIP' && <Financial data={data} onOpen={openMatter} onGo={href => router.push(href)} debtBucket={debtBucket} setDebtBucket={setDebtBucket} invoices={invoices} fee={fee} />}
          {view === 'Matter Analytics' && <Analytics data={data} onOpen={openMatter} onArea={name => router.push(casesHref({ open: '1', area: AREA_LINK[name] || name }))} />}
        </div>
      </div>
      </div>
    </div>
  )
}

function Overview({
  data, aid, account, showAccounts, onOpen, onGo, debtBucket, setDebtBucket, invoices, done, setDone, fee,
}: {
  data: DashboardSnapshot
  aid: { awaiting: number; submitted: number; rejected: number; outstanding: number }
  account: typeof CLIENT_ACCOUNT
  showAccounts: boolean
  onOpen: (id: string) => void
  onGo: (href: string) => void
  debtBucket: string | null
  setDebtBucket: (k: string | null) => void
  invoices: DashboardSnapshot['invoices']
  done: string[]
  setDone: (ids: string[]) => void
  fee: string
}) {
  const feeQ = fee ? `&fee=${encodeURIComponent(fee)}` : ''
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
          <WipBars buckets={data.wipAging} onOpen={() => onGo(fee ? `/time-recording?unbilled=1&fee=${encodeURIComponent(fee)}` : '/time-recording?unbilled=1')} />
        </Card>
        <Card title="Aged debtors">
          <DebtorList buckets={data.debtorAging} active={debtBucket} onPick={setDebtBucket} invoices={invoices} onOpen={onOpen} onInvoices={() => onGo('/billing?status=outstanding')} />
        </Card>
        <Card title="Matters by practice area">
          <AreaBars areas={data.areas} onOpen={name => onGo(`/cases?open=1&area=${encodeURIComponent(AREA_LINK[name] || name)}${feeQ}`)} />
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card title="Recent matter activity">
          <ActivityFeed items={data.activity} onOpen={onOpen} />
        </Card>
        <Card title="Upcoming deadlines">
          <DateList items={data.dates} done={done} onToggle={id => setDone(done.includes(id) ? done.filter(x => x !== id) : [...done, id])} onOpen={onOpen} />
        </Card>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Card title="Legal aid">
          <LegalAidFigures aid={aid} onGo={onGo} feeQ={feeQ} />
        </Card>
        <Card title="Client account">
          <ClientAccount account={account} showAccounts={showAccounts} onGo={onGo} />
        </Card>
      </div>
    </>
  )
}

function MyWork({
  matters, dates, onOpen, onGo, done, setDone, fee,
}: {
  matters: typeof mockMatters
  dates: DashboardSnapshot['dates']
  onOpen: (id: string) => void
  onGo: (href: string) => void
  done: string[]
  setDone: (ids: string[]) => void
  fee: string
}) {
  const hearings = dates.filter(item => item.kind === 'Hearing')
  const feeQ = fee ? `&fee=${encodeURIComponent(fee)}` : ''
  return (
    <div className="grid grid-cols-2 gap-3">
      <Card title="Assigned matters">
        {matters.length === 0 ? <Empty /> : (
          <ul className="divide-y divide-[#E2E8F0]">
            {matters.map(m => (
              <li key={m.id}>
                <button onClick={() => onOpen(m.id)} className="w-full text-left py-1.5 flex items-center gap-2 text-[12px] hover:bg-[#F8FAFC]">
                  <span className="font-semibold text-[#0F172A] whitespace-nowrap">{m.matterNo}</span>
                  <span className="truncate flex-1 text-slate-700">{m.client} · {m.description}</span>
                  <span className="text-[10px] text-slate-500 whitespace-nowrap">{m.status}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Upcoming hearings">
        {hearings.length === 0 ? <Empty /> : (
          <ul className="divide-y divide-[#E2E8F0]">
            {hearings.map(item => (
              <li key={item.id}>
                <button onClick={() => onOpen(item.matterId)} className={`w-full text-left py-1.5 flex items-center gap-2 text-[12px] rounded ${item.urgent ? 'bg-red-50' : 'hover:bg-[#F8FAFC]'}`}>
                  <span className="font-semibold text-[#0F172A]">{item.matterNo}</span>
                  <span className="truncate flex-1">{item.title}</span>
                  <span className={`text-[10px] font-medium whitespace-nowrap ${item.urgent ? 'text-red-700' : 'text-slate-500'}`}>{item.when}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <button onClick={() => onGo(`/calendar?focus=hearing${feeQ}`)} className="mt-2 text-[11px] text-[#2563EB] hover:underline">Open hearings</button>
      </Card>
      <Card title="Deadlines and outstanding tasks" className="col-span-2">
        <DateList items={dates.filter(item => item.kind !== 'Hearing')} done={done} onToggle={id => setDone(done.includes(id) ? done.filter(x => x !== id) : [...done, id])} onOpen={onOpen} />
        <button onClick={() => onGo(`/calendar?focus=tasks${feeQ}`)} className="mt-2 text-[11px] text-[#2563EB] hover:underline">Open tasks and deadlines</button>
      </Card>
    </div>
  )
}

function Financial({
  data, onOpen, onGo, debtBucket, setDebtBucket, invoices, fee,
}: {
  data: DashboardSnapshot
  onOpen: (id: string) => void
  onGo: (href: string) => void
  debtBucket: string | null
  setDebtBucket: (k: string | null) => void
  invoices: DashboardSnapshot['invoices']
  fee: string
}) {
  return (
    <>
      <Card title="Fees billed and collected">
        <FeesChart data={data} />
      </Card>
      <div className="grid grid-cols-2 gap-3">
        <Card title="Aged WIP">
          <WipBars buckets={data.wipAging} onOpen={() => onGo(fee ? `/time-recording?unbilled=1&fee=${encodeURIComponent(fee)}` : '/time-recording?unbilled=1')} />
        </Card>
        <Card title="Aged debtors">
          <DebtorList buckets={data.debtorAging} active={debtBucket} onPick={setDebtBucket} invoices={invoices} onOpen={onOpen} onInvoices={() => onGo('/billing?status=outstanding')} />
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

function Analytics({ data, onOpen, onArea }: { data: DashboardSnapshot; onOpen: (id: string) => void; onArea: (name: string) => void }) {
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
          <AreaBars areas={data.areas} onOpen={onArea} />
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

function Kpi({ label, value, trend, foot, alert, hideTrend, onClick }: { label: string; value: string; trend: number; foot: string; alert?: boolean; hideTrend?: boolean; onClick?: () => void }) {
  const up = trend >= 0
  const Tag = onClick ? 'button' : 'section'
  return (
    <Tag onClick={onClick} className={`bg-white border border-[#E2E8F0] rounded-md px-4 py-3 text-left ${onClick ? 'hover:border-[#0F172A]' : ''}`}>
      <div className="text-[12px] text-slate-500">{label}</div>
      <div className="text-[22px] font-semibold text-[#0F172A] leading-tight mt-1">{value}</div>
      {!hideTrend && (
        <div className={`text-[11px] mt-1 ${up ? 'text-[#319795]' : 'text-[#ED8936]'}`}>
          {up ? '+' : ''}{trend.toFixed(1)}% vs last month
        </div>
      )}
      <div className={`text-[11px] mt-2 ${alert ? 'text-red-600 font-medium' : 'text-slate-500'}`}>{foot}</div>
    </Tag>
  )
}

function Filter({ label, value, options, onChange, disabled }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <label className="text-[11px] text-slate-500">
      {label}
      <select aria-label={label} value={value} disabled={disabled} onChange={e => onChange(e.target.value)} className="mt-0.5 block h-8 min-w-[140px] border border-[#E2E8F0] rounded bg-white px-2 text-[12px] text-gray-800 disabled:bg-[#F8FAFC]">
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  )
}

function AlertStrip({ alerts, onOpen }: { alerts: { id: string; tone: 'urgent' | 'warn'; title: string; detail: string; href: string }[]; onOpen: (href: string) => void }) {
  const shown: { id: string; tone: 'urgent' | 'warn'; title: string; detail: string; href: string; extra: number }[] = []
  for (const alert of alerts) {
    const existing = shown.find(item => item.title === alert.title)
    if (existing) existing.extra += 1
    else shown.push({ ...alert, extra: 0 })
  }
  return (
    <div className="bg-white border border-[#E2E8F0] rounded-md divide-y divide-[#E2E8F0]">
      {shown.map(alert => (
        <button key={alert.id} onClick={() => onOpen(alert.href)} className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[12px] hover:bg-[#F8FAFC]">
          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full whitespace-nowrap ${alert.tone === 'urgent' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'}`}>{alert.title}</span>
          <span className="truncate text-slate-700">{alert.detail}{alert.extra > 0 ? ` · +${alert.extra} more` : ''}</span>
        </button>
      ))}
    </div>
  )
}

function LegalAidFigures({ aid, onGo, feeQ }: { aid: { awaiting: number; submitted: number; rejected: number; outstanding: number }; onGo: (href: string) => void; feeQ: string }) {
  const figures = [
    { label: 'Awaiting submission', value: String(aid.awaiting), href: `/legal-aid?status=awaiting${feeQ}`, alert: false },
    { label: 'Submitted', value: String(aid.submitted), href: `/legal-aid?status=submitted${feeQ}`, alert: false },
    { label: 'Rejected', value: String(aid.rejected), href: `/legal-aid?status=rejected${feeQ}`, alert: aid.rejected > 0 },
    { label: 'Outstanding payments', value: formatCurrency(aid.outstanding), href: `/legal-aid?status=payments${feeQ}`, alert: aid.outstanding > 0 },
  ]
  return (
    <div className="grid grid-cols-2 gap-2">
      {figures.map(fig => (
        <button key={fig.label} onClick={() => onGo(fig.href)} className="text-left rounded border border-[#E2E8F0] px-3 py-2 hover:bg-[#F8FAFC]">
          <div className="text-[11px] text-slate-500">{fig.label}</div>
          <div className={`text-[16px] font-semibold ${fig.alert ? 'text-red-600' : 'text-[#0F172A]'}`}>{fig.value}</div>
        </button>
      ))}
    </div>
  )
}

function ClientAccount({ account, showAccounts, onGo }: { account: typeof CLIENT_ACCOUNT; showAccounts: boolean; onGo: (href: string) => void }) {
  if (!showAccounts) {
    return <p className="text-[12px] text-slate-500">Reconciliation details are available to managers and the accounts team.</p>
  }
  const ok = account.status === 'Reconciled'
  return (
    <button onClick={() => onGo('/accounts?tab=reconcile')} className="w-full text-left">
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-500">Last reconciliation</div>
          <div className="text-[14px] font-semibold text-[#0F172A]">{account.lastReconciled}</div>
        </div>
        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${ok ? 'bg-[#E6FFFA] text-[#319795]' : 'bg-red-50 text-red-700'}`}>{account.status}</span>
      </div>
      <div className={`text-[12px] mt-2 ${account.discrepancy ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
        Outstanding discrepancy {formatCurrency(account.discrepancy)}
      </div>
      <ul className="mt-1 space-y-0.5">
        {account.items.map(item => (
          <li key={item.id} className="text-[11px] text-slate-600 flex justify-between gap-2">
            <span className="truncate">{item.label}</span>
            <span>{formatCurrency(item.amount)}</span>
          </li>
        ))}
      </ul>
    </button>
  )
}

function Empty() {
  return <p className="text-[12px] text-slate-500">Nothing assigned in this view.</p>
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

function WipBars({ buckets, onOpen }: { buckets: DashboardSnapshot['wipAging']; onOpen?: () => void }) {
  const max = Math.max(...buckets.map(b => b.amount), 1)
  return (
    <div className="space-y-2.5">
      {buckets.map(b => (
        <button key={b.label} onClick={onOpen} className="w-full text-left">
          <div className="flex justify-between text-[12px] mb-1">
            <span className="text-slate-600">{b.label}</span>
            <span className="font-medium text-[#0F172A]">{formatCurrency(b.amount)}</span>
          </div>
          <div className="h-2.5 bg-[#F8FAFC] rounded-sm overflow-hidden">
            <div className="h-full rounded-sm" style={{ width: `${(b.amount / max) * 100}%`, background: b.label.startsWith('90') ? '#DC2626' : '#2563EB' }} />
          </div>
        </button>
      ))}
    </div>
  )
}

function DebtorList({
  buckets, active, onPick, invoices, onOpen, onInvoices,
}: {
  buckets: DashboardSnapshot['debtorAging']
  active: string | null
  onPick: (k: string | null) => void
  invoices: DashboardSnapshot['invoices']
  onOpen: (id: string) => void
  onInvoices: () => void
}) {
  return (
    <div>
      {buckets.map(b => (
        <div
          key={b.label}
          className={`w-full flex items-center justify-between px-2 py-1.5 text-[12px] rounded ${active === b.key ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'}`}
        >
          <button onClick={() => onPick(active === b.key ? null : b.key)} className={`text-left ${b.label.startsWith('90') ? 'text-red-600 font-medium' : 'text-slate-700'}`}>{b.label}</button>
          <button onClick={onInvoices} className="font-medium text-[#0F172A] hover:underline">{formatCurrency(b.amount)}</button>
        </div>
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

function AreaBars({ areas, onOpen }: { areas: DashboardSnapshot['areas']; onOpen?: (area: string) => void }) {
  return (
    <div className="space-y-3">
      {areas.map(a => (
        <button key={a.area} onClick={() => onOpen?.(a.area)} className="w-full text-left">
          <div className="flex justify-between text-[12px] mb-1">
            <span>{a.area}</span>
            <span className="text-slate-500">{a.count} · {a.share}%</span>
          </div>
          <div className="h-2 bg-[#F8FAFC] rounded-sm overflow-hidden">
            <div className="h-full bg-[#0F172A] rounded-sm" style={{ width: `${a.share}%` }} />
          </div>
        </button>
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
        <li key={item.id} className={`flex items-center gap-2 py-1.5 px-1 text-[12px] rounded ${done.includes(item.id) ? 'opacity-50' : ''} ${item.urgent ? 'bg-red-50' : ''}`}>
          <input aria-label={`Complete ${item.title}`} type="checkbox" checked={done.includes(item.id)} onChange={() => onToggle(item.id)} />
          <button onClick={() => onOpen(item.matterId)} className="font-semibold text-[#0F172A] hover:underline">{item.matterNo}</button>
          <span className={`flex-1 truncate ${done.includes(item.id) ? 'line-through' : ''}`}>{item.title}</span>
          <span className="text-[10px] text-slate-500 whitespace-nowrap">{item.kind} · {item.when}</span>
          <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full whitespace-nowrap ${pill[item.priority]}`}>{item.priority}</span>
        </li>
      ))}
    </ul>
  )
}
