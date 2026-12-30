import { cn } from '@/lib/utils'

/** Chooses the variant of an order line, such as Cola, Pepsi or Sprite. Nothing is chosen at first. */
export function VariantPicker({ line, onChoose }) {
  return (
    <div role="group" aria-label={`Type of ${line.itemName}`} className="grid grid-cols-3 gap-1.5">
      {line.choices.map((v) => {
        const chosen = v.id === line.variantId
        return (
          <button
            key={v.id}
            type="button"
            aria-pressed={chosen}
            onClick={() => onChoose(v)}
            className={cn(
              'min-h-11 rounded-lg border bg-background px-2 text-sm font-medium break-words transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
              chosen && 'border-primary bg-accent text-accent-foreground hover:bg-accent',
            )}
          >
            {chosen && '✓ '}
            {v.name}
          </button>
        )
      })}
    </div>
  )
}
