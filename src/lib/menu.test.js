import { expect, it } from 'vitest'
import { featuredDishes, menuSections, priceLabel } from './menu'

const dish = (id, category, imageVersion = `v${id}`) => ({ id, category: { id: category, name: category }, imageVersion })

it('shows the lowest price when variants differ', () => {
  expect(priceLabel([{ price: 900 }, { price: 600 }])).toBe('From Rs. 600.00')
  expect(priceLabel([{ price: 160 }, { price: 160 }])).toBe('Rs. 160.00')
})

it('groups dishes by category', () => {
  expect(menuSections([dish(1, 'Kottu'), dish(2, 'Rice'), dish(3, 'Kottu')]).map((s) => s.items.map((i) => i.id))).toEqual([[1, 3], [2]])
})

it('features dishes with photos from as many categories as possible', () => {
  const items = [dish(1, 'Kottu'), dish(2, 'Kottu'), dish(3, 'Rice'), dish(4, 'Pasta', null)]
  expect(featuredDishes(items, 5).map((i) => i.id)).toEqual([1, 3, 2])
  expect(featuredDishes(items, 2).map((i) => i.id)).toEqual([1, 3])
  expect(featuredDishes([], 5)).toEqual([])
})
