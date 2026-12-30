import { useState } from 'react'
import { ItemPhoto } from '@/components/menu/ItemPhoto'
import { priceLabel } from '@/lib/menu'
import { cn } from '@/lib/utils'

/** Where the plates land above the bowl, for one to five dishes: [left %, top %] of each centre. */
const places = {
  1: [[50, 24]],
  2: [[30, 28], [70, 28]],
  3: [[20, 40], [50, 18], [80, 40]],
  4: [[14, 50], [36, 20], [64, 20], [86, 50]],
  5: [[13, 54], [25, 23], [50, 13], [75, 23], [87, 54]],
}
export const MAX_DISHES = 5

/** The bowl from the logo. Dishes rise out of it, and the chosen one is written on the bowl. */
export function DishBowl({ dishes, hotelName }) {
  const [chosenId, setChosenId] = useState(dishes[Math.floor(dishes.length / 2)]?.id)
  const chosen = dishes.find((d) => d.id === chosenId)

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[34rem]">
      <div aria-hidden className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,oklch(0.48_0.09_150/0.55),transparent_68%)]" />
      <svg viewBox="0 0 100 60" fill="none" aria-hidden className="absolute top-[37%] left-1/2 w-[26%] -translate-x-1/2">
        {[28, 50, 72].map((x, i) => (
          <path
            key={x}
            d={`M${x} 58c-9-10 9-18 0-28s9-18 2-28`}
            pathLength="1"
            strokeWidth="5"
            strokeLinecap="round"
            className="welcome-steam stroke-[oklch(0.72_0.16_45)]"
            style={{ '--delay': `${0.5 + i * 0.25}s` }}
          />
        ))}
      </svg>

      {dishes.map((dish, i) => {
        const [left, top] = places[dishes.length][i]
        const active = dish.id === chosenId
        return (
          <button
            key={dish.id}
            type="button"
            aria-pressed={active}
            aria-label={`${dish.name}, ${priceLabel(dish.variants)}`}
            onClick={() => setChosenId(dish.id)}
            className="welcome-plate absolute w-[25%] rounded-full outline-none focus-visible:ring-4 focus-visible:ring-sidebar-ring"
            style={{ left: `${left}%`, top: `${top}%`, '--from-x': `${(50 - left) * 4}%`, '--from-y': `${(72 - top) * 4}%`, '--delay': `${0.7 + i * 0.12}s` }}
          >
            <ItemPhoto
              item={dish}
              className={cn(
                'aspect-square rounded-full border-[5px] border-sidebar-primary/75 shadow-xl shadow-black/40 transition-[scale,border-color] duration-300 hover:scale-105',
                active && 'scale-112 border-[oklch(0.72_0.16_45)] hover:scale-112',
              )}
            />
          </button>
        )
      })}

      <div className="welcome-bowl absolute inset-x-[19%] top-[64%]">
        <div className="mx-[-3%] h-3 rounded-full bg-white" />
        <div className="grid aspect-[2.1/1] place-items-center rounded-b-full bg-sidebar-primary px-[14%] pb-[13%] text-center text-sidebar-primary-foreground">
          <div key={chosenId} aria-live="polite" className="animate-in fade-in slide-in-from-bottom-2 duration-300">
            <p className="text-xl leading-tight font-bold text-balance">{chosen?.name ?? hotelName}</p>
            {chosen && <p className="mt-1 font-medium text-accent-foreground tabular-nums">{priceLabel(chosen.variants)}</p>}
          </div>
        </div>
        <div className="mx-auto h-2.5 w-[30%] rounded-b-xl bg-sidebar-primary/80" />
      </div>
    </div>
  )
}
