import * as yup from 'yup'
import { positive, text } from './common'

const active = yup.boolean().required()

export const categorySchema = yup.object({ name: text('a name', 60), active })

export const extraSchema = yup.object({ name: text('a name', 60), price: positive('a price'), active })

export const itemSchema = yup.object({
  name: text('a name', 100),
  categoryId: yup
    .number()
    .transform((v, original) => (original === '' ? undefined : v))
    .required('Choose a category'),
  active,
  fullPortion: active,
  chooseInOrder: active,
  variants: yup.array().of(yup.object({ name: text('a name', 60), price: positive('a price'), active })),
  extraIds: yup.array().of(yup.number()),
})

export const recipeSchema = yup.object({
  lines: yup
    .array()
    .of(
      yup.object({
        ingredientId: yup
          .number()
          .transform((v, original) => (original === '' ? undefined : v))
          .required('Choose an ingredient'),
        quantity: positive('a quantity', 3),
      }),
    ),
})
