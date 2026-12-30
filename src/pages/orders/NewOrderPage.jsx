import { useState } from 'react'
import { flushSync } from 'react-dom'
import { toast } from 'sonner'
import { listItems } from '@/api/itemsApi'
import { getSettings } from '@/api/settingsApi'
import { printBill } from '@/components/bill/printBill'
import { AsyncContent } from '@/components/common/AsyncContent'
import { ItemGrid } from '@/components/orders/ItemGrid'
import { OrderCart } from '@/components/orders/OrderCart'
import { OrderDoneDialog } from '@/components/orders/OrderDoneDialog'
import { PaymentDialog } from '@/components/orders/PaymentDialog'
import { useApi } from '@/hooks/useApi'
import { useCart } from '@/hooks/useCart'

const loadPage = () => Promise.all([listItems(), getSettings()]).then(([items, settings]) => ({ items, settings }))

export default function NewOrderPage() {
  const page = useApi(loadPage)
  const { cart, change } = useCart()
  const [paying, setPaying] = useState(false)
  const [done, setDone] = useState(null)

  function finish(order) {
    // The bill must be on the page before the print window opens.
    flushSync(() => {
      setPaying(false)
      setDone(order)
      change({ type: 'clear' })
    })
    printBill()
  }

  async function refreshMenu(message) {
    setPaying(false)
    toast.warning(message, { duration: 8000 })
    try {
      const { items, settings } = await loadPage()
      change({ type: 'refresh', items, fullPortionPrice: settings.fullPortionPrice })
    } catch (e) {
      toast.error(e.message)
    }
    page.reload()
  }

  return (
    <div className="flex h-screen">
      <section className="min-w-0 flex-1 overflow-y-auto p-4" aria-label="Dishes">
        <h1 className="sr-only">New order</h1>
        <AsyncContent result={page}>
          {({ items, settings }) => (
            <ItemGrid
              items={items}
              onAdd={(item, variant) => change({ type: 'add', item, variant, fullPortionPrice: settings.fullPortionPrice })}
            />
          )}
        </AsyncContent>
      </section>
      <OrderCart onPay={() => page.data && setPaying(true)} />
      {paying && (
        <PaymentDialog
          cart={cart}
          discountLimit={page.data.settings.cashierDiscountLimit}
          onClose={() => setPaying(false)}
          onPaid={finish}
          onPriceChange={refreshMenu}
        />
      )}
      {done && <OrderDoneDialog order={done} settings={page.data.settings} onClose={() => setDone(null)} />}
    </div>
  )
}
