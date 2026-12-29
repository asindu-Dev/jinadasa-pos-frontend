import { useContext } from 'react'
import { CartContext } from '@/context/cartContextValue'

export const useCart = () => useContext(CartContext)
