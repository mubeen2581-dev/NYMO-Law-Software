'use client'

import { formatCurrency } from '@/lib/utils'
import { unpaidOf, trustOf, wipOf, type LegalMatter } from '@/data/mockMatters'

export function AccountingSummary({
  matter,
  tab,
  onTab,
  onRecord,
}: {
  matter: LegalMatter
  tab: 'time' | 'invoices' | 'trust'
  onTab: (t: 'time' | 'invoices' | 'trust') => void
  onRecord: () => void
}) {
  const cards = [
    { label: 'Work in Progress (WIP)', value: wipOf(matter) },
    { label: 'Unbilled Disbursements', value: matter.unbilledDisbursements },
    { label: 'Unpaid Invoices', value: unpaidOf(matter) },
    { label: 'Trust / Client Account Balance', value: trustOf(matter) },
  ]

  return (
    <div className="flex-1 min-h-0 overflow-auto bg-[#F8FAFC] p-4">
      <div className="grid grid-cols-4 gap-3 mb-4">
        {cards.map(card => (
          <div key={card.label} className="bg-white border border-[#E2E8F0] rounded-md px-3 py-2.5">
            <div className="text-[11px] uppercase tracking-wide text-slate-500">{card.label}</div>
            <div className="text-[18px] font-semibold text-[#0F172A] mt-1">{formatCurrency(card.value)}</div>
            {card.label.startsWith('Work') && (
              <div className="text-[11px] text-slate-500 mt-1">{matter.timeEntries.reduce((sum, row) => sum + row.hours, 0).toFixed(1)}h recorded</div>
            )}
          </div>
        ))}
      </div>
      <div className="bg-white border border-[#E2E8F0] rounded-md overflow-hidden">
        <div className="flex items-center gap-1 px-2 border-b border-[#E2E8F0]">
          {([['time', 'Time & Fees'], ['invoices', 'Invoices'], ['trust', 'Trust Ledger']] as const).map(([id, label]) => (
            <button
              key={id}
              onClick={() => onTab(id)}
              className={`px-3 py-2 text-[13px] border-b-2 -mb-px ${tab === id ? 'border-[#0F172A] text-[#0F172A] font-semibold' : 'border-transparent text-slate-500'}`}
            >
              {label}
            </button>
          ))}
          <button onClick={onRecord} className="ml-auto my-1.5 h-7 px-2.5 rounded bg-[#2563EB] text-white text-[12px] font-semibold">
            + Record Time
          </button>
        </div>
        {tab === 'time' && (
          <table className="w-full text-[12px]">
            <thead className="text-left text-[11px] uppercase text-slate-500 bg-[#F8FAFC]">
              <tr>
                {['Date', 'Activity', 'Description', 'Hours', 'Rate', 'Amount', 'Author', 'Billed'].map(h => (
                  <th key={h} className="px-3 py-1.5 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matter.timeEntries.map(row => (
                <tr key={row.id} className="border-t border-[#E2E8F0]">
                  <td className="px-3 py-1.5">{formatShort(row.date)}</td>
                  <td className="px-3 py-1.5">{row.activity}</td>
                  <td className="px-3 py-1.5">{row.description}</td>
                  <td className="px-3 py-1.5">{row.hours.toFixed(1)}</td>
                  <td className="px-3 py-1.5">{formatCurrency(row.rate)}</td>
                  <td className="px-3 py-1.5 font-medium">{formatCurrency(row.hours * row.rate)}</td>
                  <td className="px-3 py-1.5">{row.author}</td>
                  <td className="px-3 py-1.5">{row.billed ? 'Yes' : 'No'}</td>
                </tr>
              ))}
              {matter.timeEntries.length === 0 && <tr><td colSpan={8} className="px-3 py-8 text-center text-slate-400">No time recorded.</td></tr>}
            </tbody>
          </table>
        )}
        {tab === 'invoices' && (
          <table className="w-full text-[12px]">
            <thead className="text-left text-[11px] uppercase text-slate-500 bg-[#F8FAFC]">
              <tr>{['Number', 'Date', 'Description', 'Amount', 'Status'].map(h => <th key={h} className="px-3 py-1.5 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {matter.invoices.map(row => (
                <tr key={row.id} className="border-t border-[#E2E8F0]">
                  <td className="px-3 py-1.5 font-medium text-[#0F172A]">{row.number}</td>
                  <td className="px-3 py-1.5">{formatShort(row.date)}</td>
                  <td className="px-3 py-1.5">{row.description}</td>
                  <td className="px-3 py-1.5">{formatCurrency(row.amount)}</td>
                  <td className="px-3 py-1.5">{row.status}</td>
                </tr>
              ))}
              {matter.invoices.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-slate-400">No invoices.</td></tr>}
            </tbody>
          </table>
        )}
        {tab === 'trust' && (
          <table className="w-full text-[12px]">
            <thead className="text-left text-[11px] uppercase text-slate-500 bg-[#F8FAFC]">
              <tr>{['Date', 'Description', 'Debit', 'Credit', 'Balance'].map(h => <th key={h} className="px-3 py-1.5 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {matter.trust.map(row => (
                <tr key={row.id} className="border-t border-[#E2E8F0]">
                  <td className="px-3 py-1.5">{formatShort(row.date)}</td>
                  <td className="px-3 py-1.5">{row.description}</td>
                  <td className="px-3 py-1.5">{row.debit ? formatCurrency(row.debit) : '—'}</td>
                  <td className="px-3 py-1.5">{row.credit ? formatCurrency(row.credit) : '—'}</td>
                  <td className="px-3 py-1.5 font-medium">{formatCurrency(row.balance)}</td>
                </tr>
              ))}
              {matter.trust.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-slate-400">No client account entries.</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

function formatShort(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
