'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TopNavbar } from '@/components/matters/TopNavbar'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { Sidebar } from '@/components/layout/Sidebar'

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [query, setQuery] = useState('')

  return (
    <RequireAuth>
      <div className="h-screen flex bg-[#F8FAFC] overflow-hidden" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
        <Sidebar />
        <div className="flex-1 min-w-0 flex flex-col">
          <TopNavbar query={query} onQuery={setQuery} onCreate={() => router.push('/cases?new=1')} />
          <main className="flex-1 min-h-0 overflow-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </RequireAuth>
  )
}
