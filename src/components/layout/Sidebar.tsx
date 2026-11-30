'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Users, Briefcase, Calendar, FileText,
  Bot, Scale, Clock, Receipt, BookOpen, CreditCard,
  Globe, BarChart3, UserCog, Plug, Settings,
  ChevronRight, Building2, Bell, LogOut
} from 'lucide-react'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Clients', href: '/clients', icon: Users },
  { label: 'Cases & Matters', href: '/cases', icon: Briefcase },
  { label: 'Calendar & Tasks', href: '/calendar', icon: Calendar },
  { label: 'Documents', href: '/documents', icon: FileText },
  { label: 'AI Assistant', href: '/ai-assistant', icon: Bot, badge: 'AI' },
  { label: 'Legal Aid', href: '/legal-aid', icon: Scale },
  { label: 'Time Recording', href: '/time-recording', icon: Clock },
  { label: 'Billing & Invoices', href: '/billing', icon: Receipt },
  { label: 'Legal Accounts', href: '/accounts', icon: BookOpen },
  { label: 'Payments', href: '/payments', icon: CreditCard },
  { label: 'Client Portal', href: '/client-portal', icon: Globe },
  { label: 'Reports', href: '/reports', icon: BarChart3 },
  { label: 'Staff & Users', href: '/staff', icon: UserCog },
  { label: 'Integrations', href: '/integrations', icon: Plug },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex flex-col z-40" style={{ background: '#0d1b5c' }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#d4a822' }}>
          <Scale size={18} className="text-white" />
        </div>
        <div>
          <div className="text-white font-bold text-lg leading-none tracking-wide">NYMO</div>
          <div className="text-white/50 text-xs font-medium tracking-widest uppercase">Law</div>
        </div>
      </div>

      {/* Firm Info */}
      <div className="flex items-center gap-3 px-5 py-3 mx-3 mt-3 rounded-lg bg-white/5">
        <div className="w-7 h-7 rounded-md flex items-center justify-center bg-white/10">
          <Building2 size={14} className="text-white/70" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-white text-xs font-semibold truncate">Blackstone Solicitors</div>
          <div className="text-white/40 text-xs truncate">London Office</div>
        </div>
        <ChevronRight size={12} className="text-white/30 flex-shrink-0" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto sidebar-scroll py-3 px-3 mt-1">
        <div className="space-y-0.5">
          {navItems.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm group relative',
                  active
                    ? 'sidebar-item-active font-medium'
                    : 'text-white/60 hover:text-white/90 font-normal'
                )}
              >
                <item.icon size={16} className={cn('flex-shrink-0', active ? 'text-gold-500' : 'text-white/40 group-hover:text-white/60')} />
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="text-xs px-1.5 py-0.5 rounded font-bold" style={{ background: '#d4a822', color: '#0d1b5c', fontSize: '9px' }}>
                    {item.badge}
                  </span>
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Bottom User Area */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-navy-900" style={{ background: '#d4a822' }}>
            SJ
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-white text-xs font-semibold truncate">Sarah Johnson</div>
            <div className="text-white/40 text-xs truncate">Solicitor</div>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-1.5 rounded text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors">
              <Bell size={13} />
            </button>
            <Link href="/login" className="p-1.5 rounded text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors">
              <LogOut size={13} />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  )
}
