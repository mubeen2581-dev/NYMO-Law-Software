'use client'
import { usePathname } from 'next/navigation'
import { Search, Bell, Plus, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

const pageTitles: Record<string, { title: string; subtitle: string; action?: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Welcome back, Sarah' },
  '/clients': { title: 'Clients', subtitle: 'Manage your client base', action: 'New Client' },
  '/cases': { title: 'Cases & Matters', subtitle: 'Matter list', action: 'New Matter' },
  '/calendar': { title: 'Calendar & Tasks', subtitle: 'Appointments, hearings and tasks' },
  '/documents': { title: 'Documents', subtitle: 'Manage and generate documents', action: 'Upload Document' },
  '/ai-assistant': { title: 'AI Legal Assistant', subtitle: 'Powered by advanced AI' },
  '/legal-aid': { title: 'Legal Aid', subtitle: 'LAA claims and management', action: 'New Claim' },
  '/time-recording': { title: 'Time Recording', subtitle: 'Log and manage billable time', action: 'Add Time Entry' },
  '/billing': { title: 'Billing & Invoices', subtitle: 'Invoices and fee management', action: 'New Invoice' },
  '/accounts': { title: 'Legal Accounts', subtitle: 'Client and office accounts' },
  '/payments': { title: 'Payments', subtitle: 'Payment processing and history' },
  '/client-portal': { title: 'Client Portal', subtitle: 'Manage client portal access' },
  '/reports': { title: 'Reports & Analytics', subtitle: 'Firm performance and analytics' },
  '/staff': { title: 'Staff & Users', subtitle: 'Manage staff and permissions', action: 'Add Staff Member' },
  '/integrations': { title: 'Integrations', subtitle: 'Connected services and APIs' },
  '/settings': { title: 'Settings', subtitle: 'Firm and system configuration' },
}

export function Header() {
  const pathname = usePathname()
  const page = pageTitles[pathname] || { title: 'NYMO Law', subtitle: '' }

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-200 h-16 flex items-center px-6 gap-4">
      {/* Breadcrumb / Title */}
      <div className="flex-1 min-w-0">
        <h1 className="text-lg font-semibold text-gray-900 leading-none">{page.title}</h1>
        {page.subtitle && (
          <p className="text-xs text-gray-500 mt-0.5">{page.subtitle}</p>
        )}
      </div>

      {/* Search */}
      <div className="hidden md:flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-64">
        <Search size={15} className="text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search clients, cases..."
          className="bg-transparent text-sm text-gray-700 placeholder:text-gray-400 outline-none flex-1 w-full"
        />
        <kbd className="text-xs bg-gray-200 text-gray-500 px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
      </div>

      {/* Notifications */}
      <button className="relative p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors">
        <Bell size={18} />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500"></span>
      </button>

      {/* Action button */}
      {page.action && (
        <Button
          size="sm"
          variant="primary"
          className="flex-shrink-0"
          onClick={() => {
            if (pathname === '/cases') {
              window.dispatchEvent(new CustomEvent('nymo:new-matter'))
            }
          }}
        >
          <Plus size={15} />
          {page.action}
        </Button>
      )}
    </header>
  )
}
