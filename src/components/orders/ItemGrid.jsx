import { UtensilsCrossed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { SearchBox } from '@/components/common/SearchBox'
import { EmptyState } from '@/components/common/States'
import { ItemPhoto } from '@/components/menu/ItemPhoto'
import { forSale, isChosenInOrder, lowestPrice } from '@/lib/cart'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

/** The buttons of a dish. A dish whose variant is chosen in the order has only one. */
function choices(item) {
  if (!isChosenInOrder(item)) return item.variants.map((v) => ({ key: v.id, name: v.name, price: formatMoney(v.price), variant: v }))
  const price = lowestPrice(item.variants)
  const same = item.variants.every((v) => v.price === price)
  return [{ key: 'add', name: 'Add', price: (same ? '' : 'From ') + formatMoney(price) }]
}

/** Dishes with their variants. One tap on a variant adds it to the order. */
export function ItemGrid({ items, onAdd }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState(null)
  const available = useMemo(() => forSale(items), [items])
  const categories = [...new Map(available.map((i) => [i.category.id, i.category.name]))]
  const text = search.trim().toLowerCase()
  // A search looks through every category.
  const shown = available.filter((i) => (text ? i.name.toLowerCase().includes(text) : !category || i.category.id === category))

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={search} onChange={setSearch} label="Search dishes" className="w-52 [&_input]:h-11" />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categories">
          {[[null, 'All'], ...categories].map(([id, name]) => (
            <button
              key={id ?? 'all'}
              type="button"
              aria-pressed={!text && category === id}
              onClick={() => {
                setCategory(id)
                setSearch('')
              }}
              className={cn(
                'h-11 rounded-full border bg-card px-4 font-medium transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                !text && category === id && 'border-sidebar bg-sidebar text-sidebar-foreground hover:bg-sidebar',
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 && (
        <EmptyState
          icon={UtensilsCrossed}
          title={available.length ? 'No dishes match' : 'No dishes for sale yet'}
          description={available.length ? 'Try another name.' : 'The owner can add dishes from the Menu page.'}
        />
      )}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] items-start gap-3">
        {shown.map((item) => (
          <li key={item.id} className="overflow-hidden rounded-xl border bg-card p-3">
            {item.imageVersion && <ItemPhoto item={item} className="-mx-3 -mt-3 mb-3" />}
            <h2 className="mb-2 px-1 text-base font-semibold">{item.name}</h2>
            <div className="grid gap-1.5">
              {choices(item).map(({ key, name, price, variant }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onAdd(item, variant)}
                  aria-label={`${item.name}, ${name}, ${price}`}
                  className="flex min-h-12 items-center justify-between gap-3 rounded-lg bg-muted px-3 text-left font-medium transition-colors outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-primary active:text-primary-foreground"
                >
                  <span>{name}</span>
                  <span className="text-sm whitespace-nowrap tabular-nums opacity-80">{price}</span>
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
