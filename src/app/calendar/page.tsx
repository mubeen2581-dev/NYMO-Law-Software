'use client'
import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, statusToBadgeVariant } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { isLiveData } from '@/lib/dataMode'
import { Calendar, Clock, Plus, ChevronLeft, ChevronRight, Gavel, Video, MapPin, Users, CheckSquare, AlertCircle } from 'lucide-react'

const sampleEvents = [
  { id: '1', title: 'R v Robertson – Pre-trial Review', type: 'Court Hearing', date: '2024-11-26', time: '10:00', location: 'Westminster Magistrates Court', case: 'NYM/2024/CR/001', solicitor: 'Sarah Johnson', urgent: true },
  { id: '2', title: 'Mitchell – Client Conference', type: 'Client Meeting', date: '2024-11-27', time: '14:30', location: 'Blackstone Solicitors – Meeting Room 1', case: 'NYM/2024/FAM/002', solicitor: 'David Chen', urgent: false },
  { id: '3', title: 'Al-Hassan – Search Results Review', type: 'Internal', date: '2024-11-28', time: '09:00', location: 'Video call', case: 'NYM/2024/CON/004', solicitor: 'Sarah Johnson', urgent: false },
  { id: '4', title: 'Thompson v Retail Co – Tribunal', type: 'Hearing', date: '2024-12-02', time: '11:00', location: 'London Employment Tribunal', case: 'NYM/2024/EMP/005', solicitor: 'David Chen', urgent: true },
  { id: '5', title: 'Okafor – Medical Report Review', type: 'Internal', date: '2024-12-03', time: '15:00', location: 'Office', case: 'NYM/2024/PI/006', solicitor: 'Priya Sharma', urgent: false },
  { id: '6', title: 'Patel Visa Submission Deadline', type: 'Deadline', date: '2024-12-05', time: '17:00', location: 'Home Office Online', case: 'NYM/2024/IMM/003', solicitor: 'Priya Sharma', urgent: true },
  { id: '7', title: 'Johnston v Helix – CMC', type: 'Court Hearing', date: '2026-12-04', time: '10:30', location: 'King’s Bench Division', case: '150018', solicitor: 'Sarah Johnson', urgent: true },
  { id: '8', title: 'Smith v Jones – draft contract due', type: 'Deadline', date: '2026-12-04', time: '17:00', location: 'Matter file', case: 'SJ/014/26', solicitor: 'Sarah Johnson', urgent: true },
  { id: '9', title: 'Penfold – FDA hearing', type: 'Court Hearing', date: '2026-12-09', time: '11:00', location: 'Family Court', case: '150017', solicitor: 'David Chen', urgent: true },
  { id: '10', title: 'Langham Road – exchange', type: 'Deadline', date: '2026-12-12', time: '14:00', location: 'Completion', case: 'AJ/060/24', solicitor: 'Andrew Johnson', urgent: false },
  { id: '11', title: 'Orchard Close – survey', type: 'Deadline', date: '2026-12-08', time: '09:30', location: '9 Orchard Close', case: '150024', solicitor: 'Sam Gibbs', urgent: true },
]

const sampleTasks = [
  { id: '1', title: 'Obtain CPS disclosure – Robertson', case: 'NYM/2024/CR/001', due: '2024-11-28', priority: 'High', status: 'Pending', assignee: 'Sarah Johnson' },
  { id: '2', title: 'Draft financial consent order', case: 'NYM/2024/FAM/002', due: '2024-11-30', priority: 'Medium', status: 'In Progress', assignee: 'David Chen' },
  { id: '3', title: 'Chase HMLR search results', case: 'NYM/2024/CON/004', due: '2024-11-27', priority: 'High', status: 'Pending', assignee: 'Sarah Johnson' },
  { id: '4', title: 'File ET1 to Tribunal', case: 'NYM/2024/EMP/005', due: '2024-12-01', priority: 'High', status: 'Pending', assignee: 'David Chen' },
  { id: '5', title: 'Prepare visa bundle documents', case: 'NYM/2024/IMM/003', due: '2024-12-04', priority: 'High', status: 'In Progress', assignee: 'Priya Sharma' },
  { id: '6', title: 'Request medical report from Dr. Singh', case: 'NYM/2024/PI/006', due: '2024-12-10', priority: 'Low', status: 'Pending', assignee: 'Priya Sharma' },
  { id: '7', title: 'Chase counsel on particulars', case: '150018', due: '2026-11-28', priority: 'High', status: 'Pending', assignee: 'Sarah Johnson' },
  { id: '8', title: 'IHT400 filing – Estate of Robert Vance', case: 'DC/088/25', due: '2026-11-20', priority: 'High', status: 'Pending', assignee: 'David Chen' },
  { id: '9', title: 'Lease engrossment – Apex Holdings', case: 'PS/203/26', due: '2026-12-02', priority: 'High', status: 'Pending', assignee: 'Priya Sharma' },
]

function EventTypeIcon({ type }: { type: string }) {
  if (type === 'Court Hearing' || type === 'Hearing') return <Gavel size={14} className="text-purple-600" />
  if (type === 'Client Meeting') return <Users size={14} className="text-blue-600" />
  if (type === 'Deadline') return <AlertCircle size={14} className="text-red-600" />
  return <Calendar size={14} className="text-gray-500" />
}

function eventBg(type: string) {
  if (type === 'Court Hearing' || type === 'Hearing') return 'bg-purple-50 border-l-4 border-purple-400'
  if (type === 'Client Meeting') return 'bg-blue-50 border-l-4 border-blue-400'
  if (type === 'Deadline') return 'bg-red-50 border-l-4 border-red-400'
  return 'bg-gray-50 border-l-4 border-gray-300'
}

export default function CalendarPage() {
  const [view, setView] = useState<'week' | 'list'>('list')
  const [showNew, setShowNew] = useState(false)
  const [activeTab, setActiveTab] = useState<'events' | 'tasks'>('events')
  const [focus, setFocus] = useState<string | null>(null)
  const [feeEarner, setFeeEarner] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const next = params.get('focus')
    setFocus(next)
    setFeeEarner(params.get('fee') || '')
    if (next === 'overdue' || next === 'tasks') setActiveTab('tasks')
    else if (next) setActiveTab('events')
  }, [])

  const events = isLiveData() ? [] : sampleEvents
  const tasks = isLiveData() ? [] : sampleTasks
  const today = new Date()
  const upcoming = events.filter(e => {
    if (feeEarner && e.solicitor !== feeEarner) return false
    if (focus === 'hearing') return e.type.toLowerCase().includes('hearing') && new Date(e.date) >= today
    if (focus === 'deadline') return e.type === 'Deadline' && new Date(e.date) >= today
    return new Date(e.date) >= today
  }).sort((a, b) => a.date.localeCompare(b.date))
  const urgent = events.filter(e => e.urgent && new Date(e.date) >= today)
  const overdueTasks = tasks.filter(t => new Date(t.due) < today && t.status !== 'Complete')

  return (
    <DashboardLayout>
      <div className="space-y-5 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Upcoming Events', value: upcoming.length, icon: Calendar, color: '#0F172A' },
            { label: 'Court Hearings', value: events.filter(e => e.type.includes('Hearing') || e.type === 'Court Hearing').length, icon: Gavel, color: '#6366f1' },
            { label: 'Urgent / Deadlines', value: urgent.length, icon: AlertCircle, color: '#ef4444' },
            { label: 'Outstanding Tasks', value: tasks.filter(t => t.status !== 'Complete').length, icon: CheckSquare, color: '#f59e0b' },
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

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex border-b border-gray-200 gap-1">
            {(['events', 'tasks'] as const).map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${activeTab === tab ? 'border-navy-900 text-navy-900' : 'border-transparent text-gray-500'}`}>
                {tab === 'events' ? 'Calendar Events' : 'Tasks & Deadlines'}
              </button>
            ))}
          </div>
          <Button size="sm" onClick={() => setShowNew(true)}>
            <Plus size={14} /> {activeTab === 'events' ? 'New Event' : 'New Task'}
          </Button>
        </div>

        {/* Events */}
        {activeTab === 'events' && (
          <div className="space-y-3">
            {upcoming.map(event => (
              <div key={event.id} className={`bg-white rounded-xl p-4 border border-gray-200 hover:shadow-sm transition-all ${event.urgent ? 'ring-1 ring-red-200' : ''}`}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl flex flex-col items-center justify-center bg-navy-50 flex-shrink-0" style={{ background: '#0F172A0d' }}>
                    <div className="text-lg font-bold text-navy-900" style={{ color: '#0F172A' }}>
                      {new Date(event.date).getDate()}
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(event.date).toLocaleString('en-GB', { month: 'short' })}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <EventTypeIcon type={event.type} />
                      <span className="text-xs text-gray-400">{event.type}</span>
                      {event.urgent && <Badge variant="urgent">Urgent</Badge>}
                    </div>
                    <div className="font-semibold text-gray-900 text-sm">{event.title}</div>
                    <div className="flex items-center gap-4 mt-1.5 text-xs text-gray-500">
                      <span className="flex items-center gap-1"><Clock size={11} /> {event.time}</span>
                      <span className="flex items-center gap-1"><MapPin size={11} /> {event.location}</span>
                      <span className="flex items-center gap-1"><Users size={11} /> {event.solicitor}</span>
                    </div>
                    <div className="mt-1 text-xs font-mono text-gray-400">{event.case}</div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button size="sm" variant="outline">View Case</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tasks */}
        {activeTab === 'tasks' && (
          <Card>
            <CardContent className="p-0">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50">
                    {['Task', 'Case', 'Assigned To', 'Due Date', 'Priority', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {tasks.filter(task => {
                    if (feeEarner && task.assignee !== feeEarner) return false
                    if (focus === 'overdue') return new Date(task.due) < today && task.status !== 'Complete'
                    return true
                  }).map(task => {
                    const isOverdue = new Date(task.due) < today && task.status !== 'Complete'
                    return (
                      <tr key={task.id} className={`hover:bg-gray-50/70 ${isOverdue ? 'bg-red-50/30' : ''}`}>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{task.title}</td>
                        <td className="px-4 py-3 text-xs font-mono text-gray-500">{task.case}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{task.assignee}</td>
                        <td className={`px-4 py-3 text-xs font-medium ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
                          {isOverdue && <AlertCircle size={11} className="inline mr-1" />}
                          {new Date(task.due).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={task.priority === 'High' ? 'urgent' : task.priority === 'Medium' ? 'warning' : 'default'}>{task.priority}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={task.status === 'In Progress' ? 'info' : 'pending'}>{task.status}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <button className="text-xs text-navy-700 hover:underline">Complete</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        <Modal open={showNew} onClose={() => setShowNew(false)} title={activeTab === 'events' ? 'Add Event' : 'Add Task'} size="md">
          <div className="p-6 space-y-4">
            <Input label={activeTab === 'events' ? 'Event Title' : 'Task Title'} placeholder="Enter title..." />
            {activeTab === 'events' && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Event Type</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option>Court Hearing</option>
                  <option>Client Meeting</option>
                  <option>Deadline</option>
                  <option>Internal</option>
                  <option>Video Conference</option>
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <Input label="Date" type="date" />
              <Input label="Time" type="time" />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Link to Case</label>
              <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                <option>Select case...</option>
                <option>NYM/2024/CR/001 – R v Robertson</option>
                <option>NYM/2024/FAM/002 – Mitchell v Mitchell</option>
              </select>
            </div>
            {activeTab === 'tasks' && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Priority</label>
                <select className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none">
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            )}
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
              <Button onClick={() => setShowNew(false)}>Save</Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
