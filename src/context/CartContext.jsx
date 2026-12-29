import { useMemo, useReducer } from 'react'
import { cartReducer, emptyCart } from '@/lib/cart'
import { CartContext } from './cartContextValue'

export function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, emptyCart)
  const value = useMemo(
    () => ({ cart, change: (action) => dispatch({ ...action, requestKey: crypto.randomUUID() }) }),
    [cart],
  )
  return <CartContext value={value}>{children}</CartContext>
}
