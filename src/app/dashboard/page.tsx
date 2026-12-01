'use client'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { FirmDashboard } from '@/components/dashboard/FirmDashboard'

export default function DashboardPage() {
  return (
    <RequireAuth>
      <FirmDashboard />
    </RequireAuth>
  )
}
