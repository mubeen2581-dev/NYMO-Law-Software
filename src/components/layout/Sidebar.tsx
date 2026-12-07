'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Users, Briefcase, Calendar, FileText,
  Bot, Scale, Clock, Receipt, BookOpen, CreditCard,
  Globe, BarChart3, UserCog, Plug, Settings, LogOut,
} from 'lucide-react'
import { signOut } from '@/lib/auth'
import { currentAccess } from '@/lib/access'

const groups = [
  {
    label: 'Work',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Clients', href: '/clients', icon: Users },
      { label: 'Cases & Matters', href: '/cases', icon: Briefcase },
      { label: 'Calendar & Tasks', href: '/calendar', icon: Calendar },
      { label: 'Documents', href: '/documents', icon: FileText },
      { label: 'AI Assistant', href: '/ai-assistant', icon: Bot, badge: 'AI' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Time Recording', href: '/time-recording', icon: Clock },
      { label: 'Billing & Invoices', href: '/billing', icon: Receipt },
      { label: 'Legal Accounts', href: '/accounts', icon: BookOpen },
      { label: 'Payments', href: '/payments', icon: CreditCard },
      { label: 'Reports', href: '/reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Firm',
    items: [
      { label: 'Legal Aid', href: '/legal-aid', icon: Scale },
      { label: 'Client Portal', href: '/client-portal', icon: Globe },
      { label: 'Staff & Users', href: '/staff', icon: UserCog },
      { label: 'Integrations', href: '/integrations', icon: Plug },
      { label: 'Settings', href: '/settings', icon: Settings },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [who, setWho] = useState({ initials: 'SJ', name: 'Sarah Johnson', roleLabel: 'Solicitor' })

  useEffect(() => {
    const user = currentAccess()
    setWho({ initials: user.initials, name: user.name, roleLabel: user.roleLabel })
  }, [])

  return (
    <aside className="w-[232px] shrink-0 h-full flex flex-col bg-[#0F172A] text-white">
      <div className="h-12 px-4 flex items-center gap-2.5 border-b border-white/10">
        <span className="w-7 h-7 rounded-md bg-[#2563EB] flex items-center justify-center">
          <Scale size={15} />
        </span>
        <div className="leading-tight">
          <div className="text-[14px] font-semibold tracking-wide">NYMO</div>
          <div className="text-[10px] text-white/50 tracking-wide">Blackstone Solicitors</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-4">
        {groups.map(group => (
          <div key={group.label}>
            <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">{group.label}</div>
            <div className="space-y-0.5">
              {group.items.map(item => {
                const active = pathname === item.href || pathname.startsWith(item.href + '/')
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 h-8 px-2 rounded-md text-[13px] transition-colors ${active ? 'bg-white/10 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'}`}
                  >
                    <item.icon size={15} className={active ? 'text-[#2563EB]' : 'text-white/45'} />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#2563EB] text-white">{item.badge}</span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-2 border-t border-white/10">
        <div className="flex items-center gap-2 px-2 py-2 rounded-md">
          <div className="w-8 h-8 rounded-full bg-[#2563EB] text-[11px] font-semibold flex items-center justify-center">{who.initials}</div>
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-semibold truncate">{who.name}</div>
            <div className="text-[11px] text-white/45 truncate">{who.roleLabel}</div>
          </div>
          <button
            aria-label="Sign out"
            onClick={() => { void signOut().then(() => router.push('/')) }}
            className="p-1.5 rounded-md text-white/50 hover:text-white hover:bg-white/10"
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </aside>
  )
}
