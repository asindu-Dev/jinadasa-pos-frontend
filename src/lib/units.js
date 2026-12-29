import { formatNumber } from './format'

/** Quantities are stored in g, ml or pieces. People usually type kg or litres. */
const UNITS = {
  WEIGHT: { label: 'Weight (kg, g)', small: 'g', large: 'kg' },
  VOLUME: { label: 'Volume (litres, ml)', small: 'ml', large: 'L' },
  PIECE: { label: 'Pieces', small: 'pcs' },
}

export const unitTypes = Object.entries(UNITS).map(([value, u]) => ({ value, label: u.label }))

export const smallUnit = (type) => UNITS[type]?.small ?? ''

export const largeUnit = (type) => UNITS[type]?.large ?? smallUnit(type)

/** How many stored units are in one large unit. */
export const factor = (type) => (UNITS[type]?.large ? 1000 : 1)

/** 2500 g -> "2.5 kg", 300 g -> "300 g" */
export function formatQuantity(quantity, type) {
  const n = Number(quantity)
  const useLarge = factor(type) > 1 && Math.abs(n) >= 1000
  return useLarge ? `${formatNumber(n / 1000)} ${largeUnit(type)}` : `${formatNumber(n)} ${smallUnit(type)}`
}

/** Turns a typed kg, litre or piece value into stored units, without floating point leftovers. */
export const toStored = (value, type) => Number((Number(value) * factor(type)).toFixed(3))

export const fromStored = (value, type) => Number((Number(value) / factor(type)).toFixed(6))
