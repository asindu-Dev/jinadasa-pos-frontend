import * as yup from 'yup'
import { today } from '@/lib/format'
import { notNegative, optionalText, positive, text } from './common'

export const ingredientSchema = yup.object({
  name: text('a name', 100),
  unitType: yup.string().required(),
  warningLevel: notNegative('a warning level', 6),
  active: yup.boolean().required(),
})

export const purchaseSchema = yup.object({
  ingredientId: yup
    .number()
    .transform((v, original) => (original === '' ? undefined : v))
    .required('Choose an ingredient'),
  quantity: positive('a quantity', 6),
  totalPrice: notNegative('the total price'),
  purchaseDate: yup
    .string()
    .required('Choose a date')
    .test('not-future', 'The date cannot be in the future', (v) => !v || v <= today()),
  supplier: optionalText(100),
  note: optionalText(255),
})

export const adjustmentSchema = yup.object({
  type: yup.string().required(),
  quantity: yup.number().when('type', {
    is: 'WASTE',
    then: () => positive('a quantity', 6),
    otherwise: () => notNegative('a quantity', 6),
  }),
  reason: text('a reason', 255),
})

export const costSchema = yup.object({ newCost: notNegative('the cost', 3), reason: text('a reason', 255) })
