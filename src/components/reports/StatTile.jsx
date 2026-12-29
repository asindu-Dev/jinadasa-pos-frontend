import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatTile({ label, value, note, strong }) {
  return (
    <Card className="gap-1 px-4">
      <p className="text-muted-foreground">{label}</p>
      <p className={cn('text-xl font-semibold tracking-tight whitespace-nowrap', strong && 'text-2xl')}>{value}</p>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </Card>
  )
}
