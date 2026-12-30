import { cn } from '@/lib/utils'

/** A few choices side by side. options: [{ value, label, icon? }] */
export function SegmentedControl({ label, options, value, onChange, className }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('grid auto-cols-fr grid-flow-col gap-1 rounded-lg bg-muted p-1', className)}>
      {options.map(({ value: v, label: text, icon: Icon }) => (
        <button
          key={v}
          type="button"
          role="radio"
          aria-checked={v === value}
          onClick={() => onChange(v)}
          className={cn(
            'flex h-11 items-center justify-center gap-2 rounded-md font-medium text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
            v === value && 'bg-card text-foreground shadow-sm',
          )}
        >
          {Icon && <Icon className="size-4" aria-hidden />}
          {text}
        </button>
      ))}
    </div>
  )
}
