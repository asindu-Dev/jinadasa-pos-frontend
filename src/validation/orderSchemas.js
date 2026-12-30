import * as yup from 'yup'
import { number, optionalText, text } from './common'

export const customerSchema = yup.object({
  name: text('a name', 100),
  phone: yup
    .string()
    .trim()
    .required('Enter a phone number')
    .matches(/^[+]?[0-9 ()-]{7,25}$/, 'Enter a valid phone number'),
  note: optionalText(255),
  active: yup.boolean().required(),
})

export const discountSchema = yup.object({
  type: yup.string().required(),
  value: number('the discount')
    .moreThan(0, 'Must be more than 0')
    .when('type', { is: 'PERCENT', then: (s) => s.max(100, 'Cannot be more than 100%') }),
})

export const cancelSchema = yup.object({ reason: text('a reason', 255) })
