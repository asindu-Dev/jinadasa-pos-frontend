/** Dates are YYYY-MM-DD text. UTC is used only for counting, so the computer's time zone has no effect. */
const parse = (date) => new Date(`${date}T00:00:00Z`)
const toText = (d) => d.toISOString().slice(0, 10)
const show = (date, options) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options }).format(parse(date))

/** The same report one period earlier (-1) or later (1). */
export function movePeriod(date, period, step) {
  const d = parse(date)
  if (period === 'monthly') return toText(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + step, 1)))
  d.setUTCDate(d.getUTCDate() + step * (period === 'weekly' ? 7 : 1))
  return toText(d)
}

/** Every day from `from` to `to`, including both. */
export function listDays(from, to) {
  const days = []
  for (let d = from; d <= to; d = movePeriod(d, 'daily', 1)) days.push(d)
  return days
}

export const isDate = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text ?? '') && !Number.isNaN(parse(text).getTime())

/** "Wed, 11 Nov" */
export const formatDay = (date) => show(date, { weekday: 'short', day: 'numeric', month: 'short' })

export const formatWeekday = (date) => show(date, { weekday: 'short' })

export const dayOfMonth = (date) => String(parse(date).getUTCDate())

/** "Wednesday 11 November 2026", "9 Nov 2026 - 15 Nov 2026" or "November 2026" */
export function formatPeriod({ from, to }, period) {
  if (period === 'monthly') return show(from, { month: 'long', year: 'numeric' })
  if (from === to) return show(from, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const options = { day: 'numeric', month: 'short', year: 'numeric' }
  return `${show(from, options)} - ${show(to, options)}`
}

/** A round axis maximum that divides into four clean steps. */
export function axisMax(value) {
  if (value <= 0) return 1000
  const base = 10 ** Math.floor(Math.log10(value))
  return [1, 2, 4, 8, 10].find((m) => m * base >= value) * base
}
