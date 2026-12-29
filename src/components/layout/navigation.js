import { Boxes, ReceiptText, Settings, ShoppingCart, Users, UtensilsCrossed } from 'lucide-react'

/** `match` keeps a link highlighted on the other pages of its section. */
export const navigation = [
  { to: '/orders/new', label: 'New order', icon: ShoppingCart },
  { to: '/orders', label: 'Orders', icon: ReceiptText },
  { to: '/customers', label: 'Customers', icon: Users, match: ['/customers'] },
  { to: '/items', label: 'Menu', icon: UtensilsCrossed, ownerOnly: true, match: ['/items', '/extras'] },
  { to: '/ingredients', label: 'Stock', icon: Boxes, ownerOnly: true, match: ['/ingredients', '/purchases'] },
  { to: '/settings', label: 'Settings', icon: Settings, ownerOnly: true, match: ['/settings'] },
]
