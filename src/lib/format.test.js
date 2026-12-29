import { describe, expect, it } from 'vitest'
import { formatBillNumber, formatMoney, formatPercent } from './format'
import { formatQuantity, fromStored, toStored } from './units'

describe('format', () => {
  it('shows money with Rs.', () => {
    expect(formatMoney(1620)).toBe('Rs. 1,620.00')
    expect(formatMoney(-180.5)).toBe('-Rs. 180.50')
  })
  it('shows a dash when there is no margin', () => {
    expect(formatPercent(null)).toBe('-')
    expect(formatPercent(67.901)).toBe('67.9%')
  })
  it('pads bill numbers', () => expect(formatBillNumber(123)).toBe('000123'))
})

describe('units', () => {
  it('shows large amounts in kg and litres', () => {
    expect(formatQuantity(2500, 'WEIGHT')).toBe('2.5 kg')
    expect(formatQuantity(300, 'WEIGHT')).toBe('300 g')
    expect(formatQuantity(-1500, 'VOLUME')).toBe('-1.5 L')
    expect(formatQuantity(2000, 'PIECE')).toBe('2,000 pcs')
  })
  it('converts without floating point leftovers', () => {
    expect(toStored(1.1, 'WEIGHT')).toBe(1100)
    expect(toStored('0.15', 'WEIGHT')).toBe(150)
    expect(fromStored(150, 'WEIGHT')).toBe(0.15)
  })
})
