import { Check, CirclePlus, ShoppingCart, Soup, Tag, UserRound, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { MoneyText } from '@/components/common/MoneyText'
import { SegmentedControl } from '@/components/common/SegmentedControl'
import { EmptyState } from '@/components/common/States'
import { Stepper } from '@/components/common/Stepper'
import { ItemPhoto } from '@/components/menu/ItemPhoto'
import { CustomerPicker } from '@/components/customers/CustomerPicker'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/useCart'
import { cartTotals, dishName, lineAmount, unchosenLines } from '@/lib/cart'
import { formatMoney, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'
import { DiscountDialog } from './DiscountDialog'
import { ExtrasPicker } from './ExtrasPicker'
import { orderTypes } from './orderLabels'
import { VariantPicker } from './VariantPicker'

/** The current order. The total and Pay button always stay visible. */
export function OrderCart({ onPay }) {
  const { cart, change } = useCart()
  const [dialog, setDialog] = useState(null)
  const totals = cartTotals(cart)
  const waiting = unchosenLines(cart.lines)
  const lastLine = useRef(null)
  const last = cart.lines.at(-1)
  // Photos make the lines tall, so a new or changed last line is brought into view.
  useEffect(() => {
    lastLine.current?.scrollIntoView({ block: 'nearest' })
  }, [last?.key, last?.variantId])
  const close = () => setDialog(null)
  const set = (values) => {
    change({ type: 'set', values })
    close()
  }

  return (
    <aside className="flex h-screen w-92 shrink-0 flex-col border-l bg-card" aria-label="Current order">
      <div className="grid gap-2 border-b p-3">
        <SegmentedControl label="Order type" options={orderTypes} value={cart.orderType} onChange={(orderType) => set({ orderType })} />
        <div className="flex gap-1">
          <Button variant="ghost" className="h-11 min-w-0 flex-1 justify-start px-2" onClick={() => setDialog('customer')}>
            <UserRound />
            <span className="truncate">{cart.customer ? cart.customer.name : 'Walk-in customer'}</span>
            <span className="ml-auto text-sm text-primary">{cart.customer ? 'Change' : 'Add'}</span>
          </Button>
          {cart.customer && (
            <Button variant="ghost" size="icon-lg" aria-label="Remove customer" onClick={() => set({ customer: null })}>
              <X />
            </Button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {cart.lines.length === 0 ? (
          <EmptyState icon={ShoppingCart} title="The order is empty" description="Tap a dish to add it." />
        ) : (
          <ul className="divide-y">
            {cart.lines.map((l) => {
              const name = dishName(l)
              const photo = l.choices.find((v) => v.id === l.variantId && v.imageVersion)
              const FullIcon = l.fullPortion ? Check : Soup
              return (
                <li key={l.key} ref={l === last ? lastLine : null} className="grid gap-2 p-3">
                  <div className="flex justify-between gap-3">
                    <span className="font-semibold">{name}</span>
                    <MoneyText value={lineAmount(l)} className="font-semibold" />
                  </div>
                  {l.choices.length > 0 && (
                    <VariantPicker line={l} onChoose={(variant) => change({ type: 'variant', key: l.key, variant })} />
                  )}
                  {l.extras.map((e) => (
                    <p key={e.id} className="text-sm text-muted-foreground">
                      + {e.name} x {e.quantity} each
                    </p>
                  ))}
                  <div className="flex items-start justify-between">
                    <Stepper value={l.quantity} label={name} max={999} onChange={(quantity) => change({ type: 'quantity', key: l.key, quantity })} />
                    <div className="grid justify-items-stretch gap-1.5">
                      {l.availableExtras.length > 0 && (
                        <Button
                          variant="ghost"
                          className="h-11 justify-start"
                          onClick={() => setDialog(l)}
                          aria-label={`Extras for ${name}`}
                        >
                          <CirclePlus /> Extras
                        </Button>
                      )}
                      {l.canBeFull && (
                        <Button
                          variant="outline"
                          className={cn('h-11 justify-start', l.fullPortion && 'border-primary bg-accent text-accent-foreground hover:bg-accent')}
                          aria-pressed={l.fullPortion}
                          aria-label={`Full portion of ${dishName({ ...l, fullPortion: false })}, ${formatMoney(l.fullPortionPrice)} more`}
                          onClick={() => change({ type: 'portion', key: l.key, fullPortion: !l.fullPortion })}
                        >
                          <FullIcon /> Full
                          <span className="ml-auto text-xs font-normal tabular-nums">+{formatMoney(l.fullPortionPrice)}</span>
                        </Button>
                      )}
                    </div>
                  </div>
                  {photo && <ItemPhoto kind="variants" item={photo} className="rounded-lg border" />}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="grid gap-2 border-t p-3">
        <div className="flex justify-between text-muted-foreground">
          <span>Subtotal</span>
          <MoneyText value={totals.subtotal} />
        </div>
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="-ml-2 h-11 px-2"
            disabled={cart.lines.length === 0}
            onClick={() => setDialog('discount')}
          >
            <Tag />
            {cart.discount
              ? cart.discount.type === 'PERCENT'
                ? `Discount (${formatNumber(cart.discount.value)}%)`
                : 'Discount'
              : 'Add discount'}
          </Button>
          {cart.discount && <MoneyText value={-totals.discountAmount} />}
        </div>
        {totals.discountTooLarge && (
          <p role="alert" className="text-sm text-destructive">
            The discount is more than the subtotal. Change it to continue.
          </p>
        )}
        {waiting.length > 0 && (
          <p role="status" className="text-sm font-medium text-destructive">
            Choose the type of {[...new Set(waiting.map((l) => l.itemName))].join(', ')} to continue.
          </p>
        )}
        <div className="flex items-baseline justify-between">
          <span className="text-lg font-semibold">Total</span>
          <MoneyText value={totals.total} className="text-3xl font-bold" />
        </div>
        <Button className="h-14 text-lg" disabled={cart.lines.length === 0 || waiting.length > 0 || totals.discountTooLarge} onClick={onPay}>
          Pay
        </Button>
      </div>

      {dialog === 'customer' && <CustomerPicker onClose={close} onPick={(customer) => set({ customer })} />}
      {dialog === 'discount' && (
        <DiscountDialog discount={cart.discount} subtotal={totals.subtotal} onClose={close} onSave={(discount) => set({ discount })} />
      )}
      {dialog?.key && (
        <ExtrasPicker
          line={dialog}
          onClose={close}
          onSave={(extras) => {
            change({ type: 'extras', key: dialog.key, extras })
            close()
          }}
        />
      )}
    </aside>
  )
}
