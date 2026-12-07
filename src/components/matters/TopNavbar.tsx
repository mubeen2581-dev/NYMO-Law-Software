'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Bell, LogOut, Menu, Plus, Scale, Search, X } from 'lucide-react'
import { signOut } from '@/lib/auth'
import { currentAccess } from '@/lib/access'

const primary = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/cases', label: 'Matters' },
  { href: '/billing', label: 'Time & Billing' },
  { href: '/reports', label: 'Reports' },
]

const links = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/clients', label: 'Clients' },
  { href: '/cases', label: 'Cases & Matters' },
  { href: '/calendar', label: 'Calendar & Tasks' },
  { href: '/documents', label: 'Documents' },
  { href: '/ai-assistant', label: 'AI Assistant' },
  { href: '/legal-aid', label: 'Legal Aid' },
  { href: '/time-recording', label: 'Time Recording' },
  { href: '/billing', label: 'Billing & Invoices' },
  { href: '/accounts', label: 'Legal Accounts' },
  { href: '/payments', label: 'Payments' },
  { href: '/client-portal', label: 'Client Portal' },
  { href: '/reports', label: 'Reports' },
  { href: '/staff', label: 'Staff & Users' },
  { href: '/integrations', label: 'Integrations' },
  { href: '/settings', label: 'Settings' },
]

export function TopNavbar({
  query,
  onQuery,
  onCreate,
  matterTitle,
}: {
  query: string
  onQuery: (v: string) => void
  onCreate: () => void
  matterTitle?: string
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [menu, setMenu] = useState(false)
  const [notes, setNotes] = useState(false)
  const [profile, setProfile] = useState(false)
  const [who, setWho] = useState({ name: 'Sarah Johnson', email: 'sarah.johnson@nymolaw.co.uk', initials: 'SJ' })

  useEffect(() => {
    const user = currentAccess()
    setWho({ name: user.name, email: user.email, initials: user.initials })
  }, [])

  return (
    <header className="h-12 shrink-0 bg-[#0F172A] text-white flex items-center gap-3 px-3 relative z-40">
      <button aria-label="Menu" onClick={() => { setMenu(v => !v); setNotes(false); setProfile(false) }} className="p-1.5 rounded hover:bg-white/10">
        <Menu size={18} />
      </button>
      <div className="flex items-center gap-2 pr-2">
        <span className="w-7 h-7 rounded bg-[#2563EB] flex items-center justify-center">
          <Scale size={15} />
        </span>
        <span className="font-semibold tracking-wide text-[15px]">NYMO</span>
      </div>
      <nav className="hidden md:flex items-center gap-1">
        {primary.map(item => {
          const active = pathname === item.href || (item.href === '/cases' && pathname.startsWith('/cases'))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-2.5 h-8 inline-flex items-center rounded text-[13px] ${active ? 'bg-white/15 font-semibold' : 'text-white/80 hover:bg-white/10'}`}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
      {matterTitle ? (
        <div className="flex-1 min-w-0 text-[13px] text-white/90 truncate">{matterTitle}</div>
      ) : (
        <div className="flex-1 max-w-xl">
          <label className="flex items-center gap-2 h-8 px-3 rounded bg-white/10 border border-white/10">
            <Search size={14} className="text-white/70" />
            <input
              aria-label="Search matters, clients, or file numbers"
              value={query}
              onChange={e => onQuery(e.target.value)}
              placeholder="Search matters, clients, or file numbers..."
              className="bg-transparent outline-none text-[13px] placeholder:text-white/50 w-full"
            />
          </label>
        </div>
      )}
      <div className="ml-auto flex items-center gap-1">
        <button aria-label="Quick create" onClick={onCreate} className="p-1.5 rounded hover:bg-white/10">
          <Plus size={18} />
        </button>
        <button aria-label="Notifications" onClick={() => { setNotes(v => !v); setMenu(false); setProfile(false) }} className="p-1.5 rounded hover:bg-white/10 relative">
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
        </button>
        <button
          aria-label="Account menu"
          onClick={() => { setProfile(v => !v); setMenu(false); setNotes(false) }}
          className="ml-1 w-8 h-8 rounded-full bg-white/15 text-[12px] font-semibold flex items-center justify-center"
        >
          {who.initials}
        </button>
      </div>
      {profile && (
        <div className="absolute top-12 right-3 w-56 bg-white text-gray-800 rounded-md border border-[#E2E8F0] shadow-lg py-1 z-50">
          <div className="px-3 py-2 border-b border-[#E2E8F0]">
            <div className="text-[13px] font-semibold">{who.name}</div>
            <div className="text-[11px] text-slate-500">{who.email}</div>
          </div>
          <button
            onClick={() => { void signOut().then(() => router.push('/')) }}
            className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-left hover:bg-[#F8FAFC]"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      )}
      {menu && (
        <div className="absolute top-12 left-2 w-56 max-h-[70vh] overflow-auto bg-white text-gray-800 rounded-md border border-[#E2E8F0] shadow-lg py-1 z-50">
          {links.map(l => (
            <Link key={l.href} href={l.href} className="block px-3 py-1.5 text-[13px] hover:bg-[#F8FAFC]" onClick={() => setMenu(false)}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
      {notes && (
        <div className="absolute top-12 right-12 w-72 bg-white text-gray-800 rounded-md border border-[#E2E8F0] shadow-lg p-3 z-50">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[13px] font-semibold">Notifications</div>
            <button aria-label="Close notifications" onClick={() => setNotes(false)}><X size={14} /></button>
          </div>
          <p className="text-[12px] text-gray-600">Exchange on AJ/060/24 is due 12 Dec 2026.</p>
          <p className="text-[12px] text-gray-600 mt-2">INV-24118 on the Austin purchase is unpaid.</p>
        </div>
      )}
    </header>
  )
}
