import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { axisMax, dayOfMonth, formatDay, formatWeekday, listDays } from '@/lib/dates'
import { formatMoney, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Net revenue for each day. Every value is also in the table on the revenue report. */
export function RevenueChart({ report, title = 'Net revenue by day' }) {
  const { days } = report
  // Days still to come keep their place, so the week or month always has the same shape.
  const slots = listDays(report.from, report.to)
  const [active, setActive] = useState(null)
  const max = axisMax(Math.max(0, ...days.map((d) => d.figures.netRevenue)))
  const ticks = [1, 0.75, 0.5, 0.25, 0].map((part) => max * part)
  const short = slots.length <= 7
  const day = days[active]
  const best = days.reduce((top, d) => (d.figures.netRevenue > top.figures.netRevenue ? d : top), days[0])

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    setActive((i) => Math.min(days.length - 1, Math.max(0, (i ?? (step > 0 ? -1 : days.length)) + step)))
  }

  return (
    <Card className="overflow-visible px-4 print:break-inside-avoid">
      <h2 className="font-medium">
        {title} <span className="font-normal text-muted-foreground">(Rs.)</span>
      </h2>
      <div className="flex gap-3">
        <div className="flex h-48 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums" aria-hidden>
          {ticks.map((t) => (
            <span key={t} className="-my-2 leading-4">
              {formatNumber(t)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            role="group"
            tabIndex={0}
            aria-label={`${title}. Use the left and right arrow keys to read each day.`}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerLeave={() => setActive(null)}
            className="relative h-48 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
              {ticks.map((t) => (
                <div key={t} className="h-px bg-border" />
              ))}
            </div>
            <div className="absolute inset-0 flex">
              {slots.map((date, i) => {
                const d = days[i]
                return (
                  <div
                    key={date}
                    onPointerEnter={() => setActive(i)}
                    onPointerDown={() => setActive(i)}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end px-px"
                  >
                    {d && d === best && d.figures.netRevenue > 0 && (
                      <span className="mb-1 text-xs font-medium whitespace-nowrap">{formatNumber(d.figures.netRevenue)}</span>
                    )}
                    <div
                      className={cn(
                        'w-full max-w-6 shrink-0 rounded-t-sm bg-chart-1 transition-opacity [print-color-adjust:exact] print:opacity-100',
                        day && active !== i && 'opacity-50',
                      )}
                      style={{ height: `${((d?.figures.netRevenue ?? 0) / max) * 100}%` }}
                    />
                  </div>
                )
              })}
            </div>
            {day && (
              <div
                role="status"
                className="pointer-events-none absolute top-0 z-10 w-52 -translate-x-1/2 rounded-lg border bg-popover p-3 text-sm shadow-md print:hidden"
                style={{ left: `clamp(6.5rem, ${((active + 0.5) / slots.length) * 100}%, calc(100% - 6.5rem))` }}
              >
                <p className="mb-1 text-muted-foreground">{formatDay(day.date)}</p>
                <p className="font-semibold">{formatMoney(day.figures.netRevenue)}</p>
                <p className="text-muted-foreground">
                  {formatNumber(day.figures.orders)} orders, profit {formatMoney(day.figures.profit)}
                </p>
              </div>
            )}
          </div>
          <div className="mt-2 flex text-xs text-muted-foreground" aria-hidden>
            {slots.map((date) => (
              <span key={date} className="min-w-0 flex-1 text-center">
                {short ? formatWeekday(date) : dayOfMonth(date)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  )
}
