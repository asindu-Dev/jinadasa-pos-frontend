import { describe, expect, it } from 'vitest'
import { axisMax, formatPeriod, isDate, listDays, movePeriod } from './dates'

describe('dates', () => {
  it('moves by day, week and month', () => {
    expect(movePeriod('2026-03-01', 'daily', -1)).toBe('2026-02-28')
    expect(movePeriod('2026-12-29', 'weekly', 1)).toBe('2027-01-05')
    expect(movePeriod('2026-03-31', 'monthly', -1)).toBe('2026-02-01')
    expect(movePeriod('2026-12-31', 'monthly', 1)).toBe('2027-01-01')
  })
  it('lists every day of a period', () => {
    expect(listDays('2026-12-30', '2027-01-01')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01'])
  })
  it('names periods', () => {
    expect(formatPeriod({ from: '2026-11-01', to: '2026-11-30' }, 'monthly')).toBe('November 2026')
    expect(formatPeriod({ from: '2026-11-09', to: '2026-11-15' }, 'weekly')).toBe('9 Nov 2026 - 15 Nov 2026')
  })
  it('checks dates from the address bar', () => {
    expect(isDate('2026-11-09')).toBe(true)
    expect(isDate('2026-13-40')).toBe(false)
    expect(isDate(null)).toBe(false)
  })
  it('rounds the chart axis up', () => {
    expect(axisMax(0)).toBe(1000)
    expect(axisMax(2160)).toBe(4000)
    expect(axisMax(100000)).toBe(100000)
  })
})
