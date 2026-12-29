import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SegmentedControl } from '@/components/common/SegmentedControl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { movePeriod } from '@/lib/dates'
import { today } from '@/lib/format'

const options = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
]
const names = { daily: 'day', weekly: 'week', monthly: 'month' }

export function PeriodPicker({ value, onChange }) {
  const { period, date } = value
  const next = movePeriod(date, period, 1)
  return (
    <div className="flex flex-wrap items-center gap-3 print:hidden">
      <SegmentedControl label="Period" className="w-80" options={options} value={period} onChange={(p) => onChange({ period: p })} />
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon"
          aria-label={`Previous ${names[period]}`}
          onClick={() => onChange({ date: movePeriod(date, period, -1) })}
        >
          <ChevronLeft />
        </Button>
        <Input
          type="date"
          aria-label={period === 'daily' ? 'Date' : `Any date in the ${names[period]}`}
          className="w-44 bg-card"
          value={date}
          max={today()}
          onChange={(e) => e.target.value && onChange({ date: e.target.value })}
        />
        <Button
          variant="outline"
          size="icon"
          aria-label={`Next ${names[period]}`}
          disabled={next > today()}
          onClick={() => onChange({ date: next })}
        >
          <ChevronRight />
        </Button>
      </div>
      <Button variant="ghost" disabled={date === today()} onClick={() => onChange({ date: today() })}>
        Today
      </Button>
    </div>
  )
}
