import { ShoppingBag, UtensilsCrossed } from 'lucide-react'

export const orderTypes = [
  { value: 'DINE_IN', label: 'Dine-in', icon: UtensilsCrossed },
  { value: 'TAKEAWAY', label: 'Takeaway', icon: ShoppingBag },
]

export const orderTypeNames = { DINE_IN: 'Dine-in', TAKEAWAY: 'Takeaway' }
export const paymentNames = { CASH: 'Cash', CARD: 'Card' }
