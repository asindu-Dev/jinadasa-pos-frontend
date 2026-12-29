import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function Stepper({ value, onChange, label, max }) {
  return (
    <div className="flex items-center gap-1">
      <Button variant="outline" size="icon-lg" disabled={value === 0} aria-label={`Fewer ${label}`} onClick={() => onChange(value - 1)}>
        <Minus />
      </Button>
      <span className="w-9 text-center text-base font-semibold tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button variant="outline" size="icon-lg" disabled={value >= max} aria-label={`More ${label}`} onClick={() => onChange(value + 1)}>
        <Plus />
      </Button>
    </div>
  )
}
