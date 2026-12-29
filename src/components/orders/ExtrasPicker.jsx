import { useState } from 'react'
import { FormDialog } from '@/components/common/FormDialog'
import { MoneyText } from '@/components/common/MoneyText'
import { Stepper } from '@/components/common/Stepper'
import { Button } from '@/components/ui/button'
import { dishName } from '@/lib/cart'

export function ExtrasPicker({ line, onClose, onSave }) {
  const [counts, setCounts] = useState(() => Object.fromEntries(line.extras.map((e) => [e.id, e.quantity])))
  return (
    <FormDialog
      title={`Extras for ${dishName(line.itemName, line.variantName)}`}
      description={line.quantity > 1 ? `Added to each of the ${line.quantity} portions.` : 'Added to this dish.'}
      onClose={onClose}
    >
      <ul className="divide-y">
        {line.availableExtras.map((e) => (
          <li key={e.id} className="flex items-center gap-3 py-2">
            <div className="flex-1">
              <p className="font-medium">{e.name}</p>
              <MoneyText value={e.price} className="text-sm text-muted-foreground" />
            </div>
            <Stepper value={counts[e.id] ?? 0} label={e.name} max={20} onChange={(n) => setCounts({ ...counts, [e.id]: n })} />
          </li>
        ))}
      </ul>
      <Button
        size="lg"
        onClick={() =>
          onSave(
            line.availableExtras
              .filter((e) => counts[e.id] > 0)
              .map((e) => ({ id: e.id, name: e.name, price: e.price, quantity: counts[e.id] })),
          )
        }
      >
        Save extras
      </Button>
    </FormDialog>
  )
}
