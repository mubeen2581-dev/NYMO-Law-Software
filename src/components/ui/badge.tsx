import { cn } from '@/lib/utils'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'active' | 'pending' | 'closed' | 'urgent' | 'draft' | 'success' | 'warning' | 'info'
  className?: string
}

const variants = {
  default: 'bg-gray-100 text-gray-700',
  active: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  closed: 'bg-gray-100 text-gray-600',
  urgent: 'bg-red-100 text-red-800',
  draft: 'bg-blue-100 text-blue-800',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-orange-100 text-orange-800',
  info: 'bg-sky-100 text-sky-800',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      variants[variant],
      className
    )}>
      {children}
    </span>
  )
}

export function statusToBadgeVariant(status: string): BadgeProps['variant'] {
  const map: Record<string, BadgeProps['variant']> = {
    'Active': 'active',
    'Pending': 'pending',
    'Closed': 'closed',
    'Archived': 'closed',
    'On Hold': 'warning',
    'Urgent': 'urgent',
    'Draft': 'draft',
    'Paid': 'active',
    'Outstanding': 'warning',
    'Overdue': 'urgent',
    'Verified': 'active',
    'Submitted': 'info',
    'Rejected': 'urgent',
    'Not Started': 'default',
  }
  return map[status] || 'default'
}
