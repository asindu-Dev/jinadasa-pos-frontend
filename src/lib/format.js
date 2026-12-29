const amount = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const plain = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 })

/** 1620 -> "Rs. 1,620.00" */
export function formatMoney(value) {
  const n = Number(value ?? 0)
  return `${n < 0 ? '-' : ''}Rs. ${amount.format(Math.abs(n))}`
}

/** The same, without "Rs.", for bill columns. */
export const formatAmount = (value) => amount.format(Number(value ?? 0))

export const formatNumber = (value) => plain.format(Number(value ?? 0))

export const formatPercent = (value) => (value == null ? '-' : `${Number(value).toFixed(1)}%`)

export const formatBillNumber = (value) => String(value).padStart(6, '0')

/** The server sends Sri Lanka time without a zone, so the text is used as it is. */
export const formatDateTime = (value) => (value ? value.slice(0, 16).replace('T', ' ') : '')

/** Today in Sri Lanka, as YYYY-MM-DD. */
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Colombo' }).format(new Date())
