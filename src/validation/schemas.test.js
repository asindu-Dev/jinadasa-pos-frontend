import { expect, it } from 'vitest'
import { itemSchema } from './menuSchemas'
import { settingsSchema } from './userSchemas'
import { adjustmentSchema, purchaseSchema } from './stockSchemas'

const errorsOf = (schema, value) =>
  schema.validate(value, { abortEarly: false }).then(
    () => [],
    (e) => e.inner.map((x) => x.path),
  )

it('requires a price above zero for each variant', async () => {
  const item = { name: 'Kottu', categoryId: '1', active: true, fullPortion: false, chooseInOrder: false, extraIds: [] }
  expect(await errorsOf(itemSchema, { ...item, variants: [{ name: 'Egg', price: '', active: true }] })).toEqual(['variants[0].price'])
  expect(await errorsOf(itemSchema, { ...item, variants: [{ name: 'Egg', price: '0', active: true }] })).toEqual(['variants[0].price'])
  expect(await errorsOf(itemSchema, { ...item, variants: [{ name: 'Egg', price: '700.50', active: true }] })).toEqual([])
})

it('allows a zero stock count but not zero waste', async () => {
  expect(await errorsOf(adjustmentSchema, { type: 'COUNT', quantity: '0', reason: 'x' })).toEqual([])
  expect(await errorsOf(adjustmentSchema, { type: 'WASTE', quantity: '0', reason: 'x' })).toEqual(['quantity'])
})

it('refuses future purchase dates and part cents', async () => {
  const purchase = { ingredientId: '1', quantity: '2.5', totalPrice: '100.555', purchaseDate: '2999-01-01' }
  expect((await errorsOf(purchaseSchema, purchase)).sort()).toEqual(['purchaseDate', 'totalPrice'])
})

it('accepts an empty starting year, but not a wrong one', async () => {
  const year = (value) => settingsSchema.validateAt('foundedYear', { foundedYear: value })
  expect(await year('')).toBeNull()
  expect(await year('2000')).toBe(2000)
  for (const wrong of ['20', 'abc', '2000.5', '3000']) await expect(year(wrong)).rejects.toThrow()
})
