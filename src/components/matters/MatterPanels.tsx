'use client'

import { useState, type ReactNode } from 'react'
import { STAFF, nextDeadline, propertyOf, trustOf, unpaidOf, wipOf, type ActivityEvent, type CorrespondenceItem, type LegalMatter, type MatterEmail } from '@/data/mockMatters'
import { matterDates, matterFields, workflowOf } from '@/data/practiceTemplates'
import { formatCurrency } from '@/lib/utils'

const TODAY = '2026-12-02'

export function doneChecks(matter: LegalMatter) {
  if (matter.checks) return matter.checks
  const flow = workflowOf(matter)
  const named = flow.findIndex(step => step.stage === matter.stage)
  const through = matter.status === 'Closed' ? flow.length : named > 0 ? named : matter.status === 'Open' ? 0 : 1
  return flow.slice(0, through).flatMap(step => step.items.map(item => `${step.stage}:${item}`))
}

export function activityOf(matter: LegalMatter): ActivityEvent[] {
  const seeded: ActivityEvent[] = [
    ...matter.correspondence.map(item => ({
      id: `seed-${item.id}`,
      at: item.date,
      actor: item.author,
      kind: (item.kind === 'email' ? 'Correspondence' : 'Document') as ActivityEvent['kind'],
      detail: `${item.kind === 'email' ? 'Correspondence' : 'Document'} · ${item.subject}`,
    })),
    ...matter.timeEntries.map(row => ({
      id: `seed-${row.id}`,
      at: row.date,
      actor: row.author,
      kind: 'Action' as const,
      detail: `Time recorded · ${row.description}`,
    })),
    ...matter.invoices.map(row => ({
      id: `seed-${row.id}`,
      at: row.date,
      actor: matter.responsible,
      kind: 'Update' as const,
      detail: `Invoice ${row.number} · ${row.status}`,
    })),
  ]
  return [...(matter.activity ?? []), ...seeded].sort((a, b) => b.at.localeCompare(a.at))
}

export function inboxOf(matter: LegalMatter): MatterEmail[] {
  if (matter.emails) return matter.emails
  const client = matter.parties.find(p => p.role === 'Client')
  return matter.correspondence.filter(item => item.kind === 'email').map(item => ({
    id: `mail-${item.id}`,
    direction: item.author === matter.responsible ? 'Out' as const : 'In' as const,
    from: item.author,
    to: item.author === matter.responsible ? (client?.email || client?.name || matter.client) : matter.responsible,
    subject: item.subject,
    body: item.body || `Filed against ${matter.matterNo}. ${item.subject}`,
    date: item.date,
    filed: true,
  }))
}

function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="bg-white border border-[#E2E8F0] rounded-md">
      <header className="px-3 py-2 border-b border-[#E2E8F0] flex items-center justify-between gap-2">
        <div className="text-[12px] font-semibold text-[#0F172A]">{title}</div>
        {action}
      </header>
      <div className="p-3">{children}</div>
    </section>
  )
}

export function MatterOverview({
  matter,
  onOpenTab,
}: {
  matter: LegalMatter
  onOpenTab: (tab: string) => void
}) {
  const flow = workflowOf(matter)
  const done = new Set(doneChecks(matter))
  const total = flow.reduce((sum, step) => sum + step.items.length, 0)
  const complete = flow.reduce((sum, step) => sum + step.items.filter(item => done.has(`${step.stage}:${item}`)).length, 0)
  const hours = matter.timeEntries.reduce((sum, row) => sum + row.hours, 0)
  const tasks = flow.flatMap(step => step.items.filter(item => !done.has(`${step.stage}:${item}`)).map(item => `${step.stage} · ${item}`)).slice(0, 4)
  const activity = activityOf(matter).slice(0, 5)
  return (
    <div className="flex-1 overflow-auto p-4 grid grid-cols-3 gap-3 content-start">
      <Card title="Case status">
        <div className="text-[13px] font-semibold text-[#0F172A]">{matter.status}</div>
        <p className="text-[12px] text-slate-600 mt-1">{matter.stage || matter.matterType}</p>
        <dl className="mt-3 space-y-1">
          {matterFields(matter).slice(0, 4).map(row => (
            <div key={row.label} className="flex justify-between gap-2 text-[12px]">
              <dt className="text-slate-500">{row.label}</dt>
              <dd className={row.value ? 'text-[#0F172A] text-right' : 'text-amber-700 text-right'}>{row.value || 'To complete'}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-3 h-2 bg-[#F8FAFC] rounded-sm overflow-hidden">
          <div className="h-full bg-[#0F172A]" style={{ width: `${total ? Math.round((complete / total) * 100) : 0}%` }} />
        </div>
        <p className="text-[11px] text-slate-500 mt-1">{complete} of {total} checklist items</p>
        <button onClick={() => onOpenTab('workflow')} className="mt-2 text-[11px] text-[#2563EB] hover:underline">Open workflow</button>
      </Card>
      <Card title="Assigned solicitor">
        <div className="text-[13px] font-semibold text-[#0F172A]">{matter.responsible}</div>
        <p className="text-[12px] text-slate-600 mt-1">{matter.practiceArea} · {matter.funding}</p>
        <p className="text-[12px] text-slate-500 mt-2">Conflict {matter.conflict.toLowerCase()}</p>
      </Card>
      <Card title="Financial summary" action={<button onClick={() => onOpenTab('accounting')} className="text-[11px] text-[#2563EB] hover:underline">Ledger</button>}>
        <dl className="space-y-1 text-[12px]">
          <Row label="Time recorded" value={`${hours.toFixed(1)}h`} />
          <Row label="Unbilled WIP" value={formatCurrency(wipOf(matter))} />
          <Row label="Disbursements" value={formatCurrency(matter.unbilledDisbursements)} />
          <Row label="Unpaid invoices" value={formatCurrency(unpaidOf(matter))} />
          <Row label="Client account" value={formatCurrency(trustOf(matter))} />
        </dl>
      </Card>
      <Card title="Key dates">
        <DateLines matter={matter} />
      </Card>
      <Card title="Outstanding tasks">
        {tasks.length === 0 ? <p className="text-[12px] text-slate-500">Checklist is complete for this stage.</p> : (
          <ul className="space-y-1 text-[12px] text-slate-700">
            {tasks.map(task => <li key={task}>{task}</li>)}
          </ul>
        )}
      </Card>
      <Card title="Recent activity" action={<button onClick={() => onOpenTab('activity')} className="text-[11px] text-[#2563EB] hover:underline">History</button>}>
        <ul className="space-y-1.5">
          {activity.map(item => (
            <li key={item.id} className="text-[12px]">
              <span className="text-slate-400">{item.at.slice(0, 10)}</span> {item.detail}
            </li>
          ))}
          {activity.length === 0 && <li className="text-[12px] text-slate-500">No activity yet.</li>}
        </ul>
      </Card>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-[#0F172A]">{value}</dd>
    </div>
  )
}

function DateLines({ matter }: { matter: LegalMatter }) {
  const dates = matterDates(matter)
  if (dates.length === 0) return <p className="text-[12px] text-slate-500">No critical dates.</p>
  return (
    <ul className="space-y-1.5">
      {dates.map(item => {
        const overdue = Boolean(item.date) && item.date < TODAY
        return (
          <li key={item.id} className={`flex justify-between gap-2 text-[12px] ${overdue ? 'text-red-600 font-medium' : 'text-slate-700'}`}>
            <span className="truncate">{item.label}</span>
            <span className="whitespace-nowrap">{item.date || 'To complete'}{overdue ? ' · Overdue' : ''}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function WorkflowPanel({ matter, onToggle }: { matter: LegalMatter; onToggle: (id: string, done: boolean) => void }) {
  const flow = [
    ...(matter.openingTasks?.length ? [{ stage: 'Opening', items: matter.openingTasks }] : []),
    ...workflowOf(matter),
  ]
  const done = new Set(doneChecks(matter))
  return (
    <div className="flex-1 overflow-auto p-4 space-y-3">
      <p className="text-[12px] text-slate-500">{matter.matterType} checklist for {matter.practiceArea}. Tick an item when that step is finished.</p>
      {flow.map(step => (
        <section key={step.stage} className="bg-white border border-[#E2E8F0] rounded-md">
          <header className="px-3 py-2 text-[12px] font-semibold text-[#0F172A] border-b border-[#E2E8F0]">{step.stage}</header>
          <ul>
            {step.items.map(item => {
              const id = `${step.stage}:${item}`
              const on = done.has(id)
              return (
                <li key={id} className="px-3 py-1.5 border-b border-[#E2E8F0] last:border-0 text-[13px] flex items-center gap-2">
                  <input aria-label={item} type="checkbox" checked={on} onChange={() => onToggle(id, !on)} />
                  <span className={on ? 'text-slate-400 line-through' : 'text-slate-800'}>{item}</span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function IntegrationsPanel({ matter }: { matter: LegalMatter }) {
  const property = propertyOf(matter) || matter.description
  const tenure = matter.info.find(row => row.label === 'Tenure')?.value || 'Freehold'
  const registered = matter.status === 'Closed'
  return (
    <div className="flex-1 overflow-auto p-4 grid grid-cols-2 gap-3 content-start">
      <Card title="HM Land Registry search">
        <dl className="space-y-1 text-[12px]">
          <Row label="Property" value={property} />
          <Row label="Title number" value="TGL482910" />
          <Row label="Tenure" value={tenure} />
          <Row label="Search status" value="Official copies received" />
        </dl>
      </Card>
      <Card title="Ownership verification">
        <p className="text-[12px] text-slate-700">Registered proprietor matches the contract: {matter.parties.find(p => p.role === 'Other Side')?.name || matter.client}.</p>
        <p className="text-[12px] text-slate-500 mt-2">Verification checked against the official copy filed on this matter.</p>
      </Card>
      <Card title="Title documents">
        <ul className="text-[12px] text-slate-700 space-y-1">
          <li>Official copy of register — filed</li>
          <li>Title plan — filed</li>
          <li>Existing charges — reviewed</li>
        </ul>
      </Card>
      <Card title="Application tracking">
        <ul className="text-[12px] space-y-1">
          <li className="flex justify-between"><span>OS1 priority search</span><span className="text-slate-500">Completed</span></li>
          <li className="flex justify-between"><span>AP1 registration</span><span className={registered ? 'text-[#319795]' : 'text-amber-700'}>{registered ? 'Completed' : 'Not submitted'}</span></li>
        </ul>
      </Card>
    </div>
  )
}

export function DocumentPreview({
  matter,
  item,
  actor,
  onClose,
  onSave,
  onEmail,
}: {
  matter: LegalMatter
  item: CorrespondenceItem
  actor: string
  onClose: () => void
  onSave: (next: CorrespondenceItem, note: string) => void
  onEmail: (item: CorrespondenceItem) => void
}) {
  const [editing, setEditing] = useState(false)
  const [body, setBody] = useState(item.body || `${item.subject}\n\nPrepared for ${matter.client} on ${matter.matterNo}.`)
  const [folder, setFolder] = useState(item.folder || '')
  const versions = item.versions?.length ? item.versions : [{ id: 'v1', date: item.date, author: item.author, note: 'Filed on the matter' }]
  const folders = matter.correspondence.filter(row => row.kind === 'folder').map(row => row.subject)

  function download() {
    const blob = new Blob([body], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${item.subject.replace(/[^\w]+/g, '-').slice(0, 40) || 'document'}.txt`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <aside className="w-[320px] shrink-0 border-l border-[#E2E8F0] bg-white flex flex-col">
      <div className="flex items-center justify-between px-3 py-2 border-b border-[#E2E8F0]">
        <div className="text-[11px] font-semibold tracking-wide text-slate-400">PREVIEW</div>
        <button aria-label="Close preview" onClick={onClose} className="text-[12px] text-slate-500">Close</button>
      </div>
      <div className="p-3 overflow-auto text-[13px] flex-1">
        <div className="text-[11px] uppercase text-slate-400">{item.kind} · {item.category}</div>
        <h3 className="font-semibold text-[#0F172A] mt-1">{item.subject}</h3>
        <div className="flex flex-wrap gap-1 mt-2">
          <button onClick={() => setEditing(false)} className="h-7 px-2 rounded border border-[#E2E8F0] text-[11px]">Open</button>
          <button onClick={() => setEditing(true)} className="h-7 px-2 rounded border border-[#E2E8F0] text-[11px]">Edit</button>
          <button onClick={download} className="h-7 px-2 rounded border border-[#E2E8F0] text-[11px]">Download</button>
          <button onClick={() => onEmail(item)} className="h-7 px-2 rounded border border-[#E2E8F0] text-[11px]">Email</button>
        </div>
        {editing ? (
          <textarea aria-label="Document text" value={body} onChange={e => setBody(e.target.value)} className="mt-3 w-full h-36 border border-[#E2E8F0] rounded p-2 text-[12px]" />
        ) : (
          <p className="text-[12px] text-slate-600 mt-3 whitespace-pre-wrap">{body}</p>
        )}
        <label className="block text-[12px] text-slate-500 mt-3">Folder
          <select aria-label="Move to folder" value={folder} onChange={e => setFolder(e.target.value)} className="mt-1 w-full h-8 border border-[#E2E8F0] rounded px-2 text-[12px] text-gray-800">
            <option value="">Unfiled</option>
            {folders.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <button
          onClick={() => onSave({ ...item, body, folder: folder || undefined, status: editing ? 'Draft' : item.status }, editing ? 'Edited' : 'Moved')}
          className="mt-2 h-8 px-3 rounded bg-[#2563EB] text-white text-[12px] font-semibold"
        >
          Save
        </button>
        <div className="mt-4 text-[11px] font-semibold tracking-wide text-slate-400">VERSION HISTORY</div>
        <ul className="mt-1 space-y-1">
          {versions.map(version => (
            <li key={version.id} className="text-[12px] text-slate-600">{version.date} · {version.author} · {version.note}</li>
          ))}
          <li className="text-[11px] text-slate-400">Saving adds a version by {actor}.</li>
        </ul>
      </div>
    </aside>
  )
}

export function EmailPanel({
  matter,
  actor,
  draftSubject,
  onSend,
}: {
  matter: LegalMatter
  actor: string
  draftSubject: string
  onSend: (email: MatterEmail, file: boolean) => void
}) {
  const client = matter.parties.find(p => p.role === 'Client')
  const [to, setTo] = useState(client?.email || '')
  const [subject, setSubject] = useState(draftSubject)
  const [body, setBody] = useState('')
  const [file, setFile] = useState(true)
  const inbox = inboxOf(matter)
  return (
    <div className="flex-1 min-h-0 grid grid-cols-[1fr_320px]">
      <div className="overflow-auto border-r border-[#E2E8F0] bg-white">
        <div className="px-3 py-2 text-[12px] font-semibold text-[#0F172A] border-b border-[#E2E8F0]">Outlook · {matter.matterNo}</div>
        {inbox.length === 0 && <p className="p-3 text-[12px] text-slate-500">No emails filed on this matter yet.</p>}
        {inbox.map(mail => (
          <article key={mail.id} className="px-3 py-2 border-b border-[#E2E8F0] text-[12px]">
            <div className="flex justify-between gap-2">
              <span className="font-semibold text-[#0F172A]">{mail.subject}</span>
              <span className="text-slate-400 whitespace-nowrap">{mail.date}</span>
            </div>
            <div className="text-slate-500">{mail.direction === 'In' ? 'From' : 'To'} {mail.direction === 'In' ? mail.from : mail.to}</div>
            <p className="text-slate-700 mt-1">{mail.body}</p>
            {mail.filed && <div className="text-[10px] text-[#319795] mt-1">Filed on the matter</div>}
          </article>
        ))}
      </div>
      <form
        className="p-3 bg-[#F8FAFC] space-y-2"
        onSubmit={e => {
          e.preventDefault()
          if (!subject.trim()) return
          onSend({
            id: `mail-${Date.now()}`,
            direction: 'Out',
            from: actor,
            to: to || matter.client,
            subject: subject.trim(),
            body: body.trim() || `Sent from ${matter.matterNo}.`,
            date: TODAY,
            filed: file,
          }, file)
          setBody('')
        }}
      >
        <div className="text-[12px] font-semibold text-[#0F172A]">New email</div>
        <input aria-label="To" value={to} onChange={e => setTo(e.target.value)} placeholder="To" className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[12px]" />
        <input aria-label="Subject" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject" className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[12px]" />
        <textarea aria-label="Message" value={body} onChange={e => setBody(e.target.value)} placeholder="Message" className="w-full h-28 border border-[#E2E8F0] rounded p-2 text-[12px]" />
        <label className="flex items-center gap-2 text-[12px] text-slate-600">
          <input type="checkbox" checked={file} onChange={e => setFile(e.target.checked)} />
          File a copy on this matter
        </label>
        <button className="h-8 px-3 rounded bg-[#2563EB] text-white text-[12px] font-semibold">Send</button>
      </form>
    </div>
  )
}

export function LegalAidPanel({ matter }: { matter: LegalMatter }) {
  const reference = `LAA/${matter.matterNo.replace(/[^\d]/g, '').slice(0, 6) || '000'}`
  const fee = matter.funding === 'Criminal Legal Aid' ? 'PROE1' : matter.practiceArea === 'Family Law' ? 'FVP010' : 'HOUS'
  const hours = matter.timeEntries.reduce((sum, row) => sum + row.hours, 0)
  return (
    <div className="flex-1 overflow-auto p-4 grid grid-cols-2 gap-3 content-start">
      <Card title="Funding">
        <dl className="space-y-1 text-[12px]">
          <Row label="Reference" value={reference} />
          <Row label="Scheme" value={matter.funding} />
          <Row label="Status" value={matter.status === 'Closed' ? 'Closed' : 'Live'} />
          <Row label="Fee code" value={fee} />
        </dl>
        <a href="/legal-aid" className="inline-block mt-3 text-[12px] text-[#2563EB] font-semibold">Open monthly bulk claims</a>
      </Card>
      <Card title="Work recorded">
        <p className="text-[12px] text-slate-700">{hours.toFixed(1)} hours on this certificate, recorded by {matter.responsible}.</p>
      </Card>
      <Card title="Claims and submissions">
        <table className="w-full text-[12px]">
          <thead className="text-left text-[11px] uppercase text-slate-500">
            <tr><th className="py-1 font-medium">Date</th><th className="font-medium">Claim</th><th className="font-medium">Status</th></tr>
          </thead>
          <tbody>
            <tr className="border-t border-[#E2E8F0]"><td className="py-1.5">{matter.lastActivity}</td><td>Profit costs</td><td>{matter.status === 'Closed' ? 'Submitted' : 'Awaiting submission'}</td></tr>
            <tr className="border-t border-[#E2E8F0]"><td className="py-1.5">2026-10-01</td><td>Disbursements</td><td>Draft</td></tr>
          </tbody>
        </table>
      </Card>
    </div>
  )
}

export function CriticalDatesPanel({
  matter,
  onAdd,
}: {
  matter: LegalMatter
  onAdd: (label: string, date: string, owner: string, reminder: string) => void
}) {
  const [label, setLabel] = useState('')
  const [date, setDate] = useState('')
  const [owner, setOwner] = useState(matter.responsible)
  const [reminder, setReminder] = useState('2 days before')
  const overdue = matter.criticalDates.filter(item => item.date && item.date < TODAY)
  const next = nextDeadline(matter)
  return (
    <div className="flex-1 overflow-auto p-4 grid grid-cols-2 gap-3 content-start">
      <section className="bg-white border border-[#E2E8F0] rounded-md">
        <div className="px-3 py-2 text-[12px] font-semibold text-[#0F172A] border-b border-[#E2E8F0]">Critical dates</div>
        {overdue.length > 0 && (
          <div className="px-3 py-2 text-[12px] text-red-700 bg-red-50 border-b border-[#E2E8F0]">{overdue.length} overdue · {overdue.map(item => item.label).join(', ')}</div>
        )}
        {matter.criticalDates.map(item => {
          const late = Boolean(item.date) && item.date < TODAY
          return (
            <div key={item.id} className={`px-3 py-2 border-b border-[#E2E8F0] last:border-0 text-[13px] ${late ? 'bg-red-50' : ''}`}>
              <div className="flex justify-between gap-2">
                <span className={late ? 'text-red-700 font-medium' : ''}>{item.label}</span>
                <span className={late ? 'text-red-700' : 'text-slate-500'}>{item.date}{late ? ' · Overdue' : ''}</span>
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">{item.owner || matter.responsible} · Reminder {item.reminder || '2 days before'}</div>
            </div>
          )
        })}
        {matter.criticalDates.length === 0 && <p className="px-3 py-3 text-[12px] text-slate-500">No dates on this matter.</p>}
        {next && <p className="px-3 py-2 text-[11px] text-slate-500">Next: {next.label} · {next.date}</p>}
      </section>
      <form
        className="bg-white border border-[#E2E8F0] rounded-md p-3 space-y-2"
        onSubmit={e => {
          e.preventDefault()
          if (!label.trim() || !date) return
          onAdd(label.trim(), date, owner, reminder)
          setLabel('')
          setDate('')
        }}
      >
        <div className="text-[12px] font-semibold text-[#0F172A]">Add a date</div>
        <input aria-label="Date label" value={label} onChange={e => setLabel(e.target.value)} placeholder="Exchange, completion, hearing" className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px]" />
        <input aria-label="Deadline date" type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px]" />
        <select aria-label="Responsible" value={owner} onChange={e => setOwner(e.target.value)} className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px]">
          {STAFF.map(name => <option key={name}>{name}</option>)}
        </select>
        <select aria-label="Reminder" value={reminder} onChange={e => setReminder(e.target.value)} className="w-full h-8 border border-[#E2E8F0] rounded px-2 text-[13px]">
          {['On the day', '1 day before', '2 days before', '1 week before'].map(option => <option key={option}>{option}</option>)}
        </select>
        <button className="h-8 px-3 rounded bg-[#2563EB] text-white text-[12px] font-semibold">Save date</button>
      </form>
    </div>
  )
}

export function ActivityPanel({ matter }: { matter: LegalMatter }) {
  const rows = activityOf(matter)
  return (
    <div className="flex-1 overflow-auto bg-white">
      <table className="w-full text-[12px]">
        <thead className="sticky top-0 bg-[#F8FAFC] text-left text-[11px] uppercase text-slate-500">
          <tr>{['When', 'Who', 'Type', 'What happened'].map(heading => <th key={heading} className="px-3 py-2 font-medium">{heading}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.id} className="border-t border-[#E2E8F0]">
              <td className="px-3 py-1.5 whitespace-nowrap text-slate-500">{row.at}</td>
              <td className="px-3 py-1.5">{row.actor}</td>
              <td className="px-3 py-1.5">{row.kind}</td>
              <td className="px-3 py-1.5">{row.detail}</td>
            </tr>
          ))}
          {rows.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-slate-400">No history yet.</td></tr>}
        </tbody>
      </table>
    </div>
  )
}

export function MatterAiDialog({
  matter,
  onClose,
  onApply,
}: {
  matter: LegalMatter
  onClose: () => void
  onApply: (title: string, body: string) => void
}) {
  const [mode, setMode] = useState<'Summarise the case' | 'Draft correspondence' | 'Review documents' | 'Generate a document'>('Summarise the case')
  const property = propertyOf(matter)
  const text: Record<typeof mode, string> = {
    'Summarise the case': `${matter.client} — ${matter.matterNo}. ${matter.description}. Status ${matter.status}${matter.stage ? `, stage ${matter.stage}` : ''}. ${matter.responsible} is responsible. Funding is ${matter.funding}. ${property ? `Property: ${property}.` : ''} Conflict check is ${matter.conflict.toLowerCase()}.`,
    'Draft correspondence': `Dear ${matter.client},\n\nI am writing on ${matter.matterNo} regarding ${matter.description}. The file is ${matter.status.toLowerCase()}${matter.stage ? ` (${matter.stage})` : ''}. Please contact me if you need anything further.\n\nYours sincerely,\n${matter.responsible}`,
    'Review documents': matter.correspondence.length
      ? matter.correspondence.slice(0, 4).map(item => `${item.date} ${item.kind.toUpperCase()} — ${item.subject} (${item.status}).`).join('\n')
      : 'No documents are filed yet. Add correspondence before asking for a review.',
    'Generate a document': `${matter.matterType}\nMatter ${matter.matterNo}\nClient: ${matter.client}\n${property ? `Property: ${property}\n` : ''}Responsible solicitor: ${matter.responsible}\n\nThis draft uses the details held on the matter file and should be checked before it is sent.`,
  }
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-6" onClick={onClose}>
      <div className="bg-white w-full max-w-lg rounded-md border border-[#E2E8F0] shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E2E8F0] bg-[#0F172A] text-white rounded-t-md">
          <h2 className="text-[15px] font-semibold">Matter AI</h2>
          <button aria-label="Close Matter AI" onClick={onClose} className="text-[12px]">Close</button>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap gap-1">
            {(Object.keys(text) as Array<typeof mode>).map(option => (
              <button key={option} onClick={() => setMode(option)} className={`h-7 px-2 rounded text-[12px] ${mode === option ? 'bg-[#0F172A] text-white' : 'border border-[#E2E8F0]'}`}>{option}</button>
            ))}
          </div>
          <p className="text-[12px] text-slate-500">Uses the client, status, dates and documents already stored on {matter.matterNo}. A solicitor must review anything before it is sent.</p>
          <pre className="text-[12px] whitespace-pre-wrap bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3 text-slate-800">{text[mode]}</pre>
          <button onClick={() => onApply(mode, text[mode])} className="h-8 px-3 rounded bg-[#2563EB] text-white text-[12px] font-semibold">Save onto the matter</button>
        </div>
      </div>
    </div>
  )
}
