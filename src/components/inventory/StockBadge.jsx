import { StatusBadge } from '@/components/common/StatusBadge'

export function StockBadge({ ingredient }) {
  if (ingredient.quantity < 0) return <StatusBadge tone="bad">Below zero</StatusBadge>
  if (ingredient.quantity <= ingredient.warningLevel) return <StatusBadge tone="warning">Low</StatusBadge>
  return <StatusBadge tone="good">In stock</StatusBadge>
}
