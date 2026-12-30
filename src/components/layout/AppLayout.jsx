import { Outlet } from 'react-router'
import { CartProvider } from '@/context/CartContext'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  return (
    <div className="flex min-h-screen print:block">
      <Sidebar />
      <main className="min-w-0 flex-1">
        {/* Signing out removes the layout, so the next user starts with an empty order. */}
        <CartProvider>
          <Outlet />
        </CartProvider>
      </main>
    </div>
  )
}

/** Standard page spacing. The order screen uses the full window instead. */
export const Page = ({ children }) => (
  <div className="mx-auto grid max-w-6xl gap-6 p-6 print:block print:max-w-none print:p-0">{children}</div>
)
