import { expect, it } from 'vitest'
import { cartReducer, cartTotals, emptyCart, needsApproval, requestLines } from './cart'

const egg = { id: 7, name: 'Extra egg', price: 100, active: true }
const kottu = {
  id: 1,
  name: 'Kottu',
  active: true,
  category: { active: true },
  extras: [egg],
  variants: [
    { id: 11, name: 'Chicken', price: 900, active: true },
    { id: 12, name: 'Veg', price: 600, active: true },
  ],
}
const add = (cart, variant, key) => cartReducer(cart, { type: 'add', item: kottu, variant, requestKey: key })
const twoChicken = () => add(add(emptyCart, kottu.variants[0], 'a'), kottu.variants[0], 'b')

it('adds the same dish to one line', () => {
  const cart = twoChicken()
  expect(cart.lines).toHaveLength(1)
  expect(cart.lines[0].quantity).toBe(2)
})

it('matches the example bill in the spec', () => {
  let cart = cartReducer(twoChicken(), { type: 'extras', key: 'a', extras: [{ ...egg, quantity: 1 }], requestKey: 'c' })
  cart = cartReducer(cart, { type: 'set', values: { discount: { type: 'PERCENT', value: 10 } }, requestKey: 'd' })
  expect(cartTotals(cart)).toMatchObject({ subtotal: 2000, discountAmount: 200, total: 1800 })
  expect(requestLines(cart.lines)).toEqual([
    { variantId: 11, quantity: 2, extras: [{ extraId: 7, quantityPerPortion: 1 }] },
  ])
  // A dish with other extras is a separate line.
  expect(add(cart, kottu.variants[0], 'e').lines).toHaveLength(2)
})

it('rounds a percentage discount like the server', () => {
  const lines = [{ unitPrice: 333.33, quantity: 1, extras: [] }]
  expect(cartTotals({ lines, discount: { type: 'PERCENT', value: 7.5 } }).discountAmount).toBe(25)
  expect(cartTotals({ lines, discount: { type: 'AMOUNT', value: 400 } }).discountTooLarge).toBe(true)
})

it('asks for approval only above the limit', () => {
  expect(needsApproval({ subtotal: 1800, discountAmount: 180 }, 10)).toBe(false)
  expect(needsApproval({ subtotal: 1800, discountAmount: 180.01 }, 10)).toBe(true)
})

it('changes the request key with every change', () => {
  expect(twoChicken().requestKey).toBe('b')
})

it('removes a line at quantity zero', () => {
  expect(cartReducer(twoChicken(), { type: 'quantity', key: 'a', quantity: 0, requestKey: 'x' }).lines).toEqual([])
})

it('applies new prices and drops dishes that are not for sale', () => {
  const cart = add(twoChicken(), kottu.variants[1], 'v')
  const items = [
    { ...kottu, variants: [{ ...kottu.variants[0], price: 950 }, { ...kottu.variants[1], active: false }] },
  ]
  const fresh = cartReducer(cart, { type: 'refresh', items, requestKey: 'r' })
  expect(fresh.lines).toHaveLength(1)
  expect(cartTotals(fresh).total).toBe(1900)
})
