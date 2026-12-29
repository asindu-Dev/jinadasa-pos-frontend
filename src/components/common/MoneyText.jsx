import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

export const MoneyText = ({ value, className }) => (
  <span className={cn('whitespace-nowrap tabular-nums', className)}>{formatMoney(value)}</span>
)
