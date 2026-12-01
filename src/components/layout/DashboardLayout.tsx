'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { TopNavbar } from '@/components/matters/TopNavbar'
import { RequireAuth } from '@/components/auth/RequireAuth'

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [query, setQuery] = useState('')

  return (
    <RequireAuth>
      <div className="h-screen flex flex-col bg-[#F4F6F9] overflow-hidden" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
        <TopNavbar query={query} onQuery={setQuery} onCreate={() => router.push('/cases?new=1')} />
        <main className="flex-1 min-h-0 overflow-auto p-6">
          {children}
        </main>
      </div>
    </RequireAuth>
  )
}
