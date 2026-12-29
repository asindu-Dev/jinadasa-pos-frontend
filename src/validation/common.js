import * as yup from 'yup'

export const text = (label, max) =>
  yup.string().trim().required(`Enter ${label}`).max(max, `Use ${max} characters or fewer`)

export const optionalText = (max) => yup.string().trim().max(max, `Use ${max} characters or fewer`)

/** A number typed into a text box. An empty box counts as missing, not zero. */
export const number = (label, places = 2) =>
  yup
    .number()
    .transform((value, original) => (String(original).trim() === '' ? undefined : value))
    .typeError('Enter a number')
    .required(`Enter ${label}`)
    .test('places', `Use up to ${places} decimal places`, (v) => v == null || Math.abs(v - Number(v.toFixed(places))) < 1e-9)

export const positive = (label, places) => number(label, places).moreThan(0, 'Must be more than 0')

export const notNegative = (label, places) => number(label, places).min(0, 'Cannot be less than 0')
