'use client'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { CasesApp } from '@/components/matters/CasesApp'

export default function CasesPage() {
  return (
    <RequireAuth>
      <CasesApp />
    </RequireAuth>
  )
}
