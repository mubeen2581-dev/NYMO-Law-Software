'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { accessFromSession, setCachedAccess } from '@/lib/access'
import { api } from '@/lib/api'
import { setDataMode, type DataMode } from '@/lib/dataMode'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([
      api<{ user: Parameters<typeof accessFromSession>[0] }>('/api/auth/session'),
      api<{ mode: DataMode }>('/api/mode'),
    ])
      .then(([session, data]) => {
        if (!active) return
        setCachedAccess(accessFromSession(session.user))
        setDataMode(data.mode)
        setReady(true)
      })
      .catch(() => {
        if (!active) return
        setCachedAccess(null)
        router.replace('/login')
      })
    return () => { active = false }
  }, [router])

  if (!ready) {
    return <div className="h-screen bg-[#0F172A]" />
  }
  return <>{children}</>
}
