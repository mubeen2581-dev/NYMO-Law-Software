'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { isSignedIn } from '@/lib/auth'

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!isSignedIn()) router.replace('/login')
    else setReady(true)
  }, [router])

  if (!ready) {
    return <div className="h-screen bg-[#1E365E]" />
  }
  return <>{children}</>
}
