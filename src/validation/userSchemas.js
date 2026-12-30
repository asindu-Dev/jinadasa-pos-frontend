import * as yup from 'yup'
import { notNegative, number, optionalText, text } from './common'

export const loginSchema = yup.object({
  username: yup.string().trim().required('Enter your username'),
  password: yup.string().required('Enter your password'),
})

const password = yup.string().min(8, 'Use 8 to 64 characters').max(64, 'Use 8 to 64 characters')

export const newUserSchema = yup.object({
  username: text('a username', 50),
  password: password.required('Enter a password'),
  role: yup.string().required(),
})

export const editUserSchema = yup.object({
  role: yup.string().required(),
  active: yup.boolean().required(),
  password: password.transform((v) => (v === '' ? undefined : v)),
})

export const settingsSchema = yup.object({
  hotelName: text('the hotel name', 100),
  address: optionalText(255),
  phone: optionalText(50),
  footerMessage: optionalText(255),
  openingHours: optionalText(100),
  foundedYear: yup
    .number()
    .transform((value, original) => (String(original ?? '').trim() === '' ? null : value))
    .nullable()
    .typeError('Enter a year, such as 2000')
    .integer('Enter a year, such as 2000')
    .min(1800, 'Enter a year after 1800')
    .max(new Date().getFullYear(), 'The year cannot be in the future'),
  cashierDiscountLimit: number('the limit').min(0, 'Use 0 to 100').max(100, 'Use 0 to 100'),
  fullPortionPrice: notNegative('the price'),
  fullPortionRecipePercent: number('a percentage').min(100, 'Use 100 to 500').max(500, 'Use 100 to 500'),
})
