/** Order calculations for display. Money is counted in cents, so sums are exact. The server has the final say. */
const cents = (value) => Math.round(Number(value) * 100)

export const lineAmount = (line) =>
  ((cents(line.unitPrice) + line.extras.reduce((sum, e) => sum + cents(e.price) * e.quantity, 0)) * line.quantity) / 100

export function cartTotals({ lines, discount }) {
  const subtotal = lines.reduce((sum, l) => sum + cents(lineAmount(l)), 0)
  let off = 0
  if (discount) {
    off = discount.type === 'PERCENT' ? Math.round((subtotal * cents(discount.value)) / 10000) : cents(discount.value)
  }
  return { subtotal: subtotal / 100, discountAmount: off / 100, total: (subtotal - off) / 100, discountTooLarge: off > subtotal }
}

/** Whether a cashier needs the owner's password for this discount. */
export function needsApproval({ subtotal, discountAmount }, limitPercent) {
  return cents(discountAmount) > Math.round((cents(subtotal) * cents(limitPercent)) / 10000)
}

export const emptyCart = { lines: [], orderType: 'DINE_IN', customer: null, discount: null, requestKey: null }

/**
 * Every change brings a new request key. Paying again for an unchanged cart reuses the key,
 * so a checkout repeated after a network failure is saved only once.
 */
export function cartReducer(cart, action) {
  const next = change(cart, action)
  return next === cart ? cart : { ...next, requestKey: action.requestKey }
}

function change(cart, action) {
  switch (action.type) {
    case 'add': {
      const { item, variant } = action
      const same = cart.lines.find((l) => l.variantId === variant.id && l.extras.length === 0)
      if (same) return setLine(cart, same.key, { quantity: Math.min(same.quantity + 1, 999) })
      const line = {
        key: action.requestKey,
        variantId: variant.id,
        itemName: item.name,
        variantName: variant.name,
        unitPrice: variant.price,
        quantity: 1,
        extras: [],
        availableExtras: item.extras.filter((e) => e.active),
      }
      return { ...cart, lines: [...cart.lines, line] }
    }
    case 'quantity':
      return action.quantity < 1
        ? { ...cart, lines: cart.lines.filter((l) => l.key !== action.key) }
        : setLine(cart, action.key, { quantity: Math.min(action.quantity, 999) })
    case 'extras':
      return setLine(cart, action.key, { extras: action.extras })
    case 'set':
      return { ...cart, ...action.values }
    case 'refresh':
      return { ...cart, lines: cart.lines.flatMap((l) => refreshLine(l, action.items)) }
    case 'clear':
      return emptyCart
    default:
      return cart
  }
}

const setLine = (cart, key, values) => ({
  ...cart,
  lines: cart.lines.map((l) => (l.key === key ? { ...l, ...values } : l)),
})

/** Applies current prices, and removes dishes and extras that are no longer for sale. */
function refreshLine(line, items) {
  const item = forSale(items).find((i) => i.variants.some((v) => v.id === line.variantId))
  if (!item) return []
  const variant = item.variants.find((v) => v.id === line.variantId)
  const availableExtras = item.extras.filter((e) => e.active)
  const extras = line.extras.flatMap((e) => {
    const current = availableExtras.find((x) => x.id === e.id)
    return current ? [{ ...e, name: current.name, price: current.price }] : []
  })
  return [{ ...line, itemName: item.name, variantName: variant.name, unitPrice: variant.price, extras, availableExtras }]
}

/** Active items in active categories, with only their active variants. */
export const forSale = (items) =>
  items
    .filter((i) => i.active && i.category.active)
    .map((i) => ({ ...i, variants: i.variants.filter((v) => v.active) }))
    .filter((i) => i.variants.length > 0)

/** The lines in the form the server expects. */
export const requestLines = (lines) =>
  lines.map((l) => ({
    variantId: l.variantId,
    quantity: l.quantity,
    extras: l.extras.map((e) => ({ extraId: e.id, quantityPerPortion: e.quantity })),
  }))

/** "Regular" is the name of the only variant of an item without choices, so it is not worth showing. */
export const dishName = (itemName, variantName) => (variantName === 'Regular' ? itemName : `${itemName} - ${variantName}`)
