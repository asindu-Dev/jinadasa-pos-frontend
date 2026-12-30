import { lowestPrice } from './cart'
import { formatMoney } from './format'

/** The price of a dish, or its lowest price when the variants differ. */
export function priceLabel(variants) {
  const lowest = lowestPrice(variants)
  return (variants.every((v) => v.price === lowest) ? '' : 'From ') + formatMoney(lowest)
}

/** Dishes for sale by category: [{ id, name, items }] */
export function menuSections(items) {
  const sections = new Map()
  for (const item of items) {
    const { id, name } = item.category
    if (!sections.has(id)) sections.set(id, { id, name, items: [] })
    sections.get(id).items.push(item)
  }
  return [...sections.values()]
}

/** Up to `count` dishes with a photo. Every category gets a turn before a second dish from the same one. */
export function featuredDishes(items, count) {
  const groups = menuSections(items.filter((i) => i.imageVersion)).map((s) => s.items)
  const rounds = Math.max(0, ...groups.map((g) => g.length))
  return Array.from({ length: rounds }, (_, round) => groups.flatMap((g) => g[round] ?? [])).flat().slice(0, count)
}
