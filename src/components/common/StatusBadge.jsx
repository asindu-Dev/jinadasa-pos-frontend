import { cn } from '@/lib/utils'

const tones = {
  good: 'bg-success/10 text-success',
  warning: 'bg-warning/12 text-warning',
  bad: 'bg-destructive/10 text-destructive',
  neutral: 'bg-secondary text-secondary-foreground',
}

export function StatusBadge({ tone = 'neutral', children }) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap', tones[tone])}>
      {children}
    </span>
  )
}

export const ActiveBadge = ({ active }) => (
  <StatusBadge tone={active ? 'good' : 'neutral'}>{active ? 'Active' : 'Inactive'}</StatusBadge>
)
