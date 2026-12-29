import { Banknote, CreditCard, Loader2, TriangleAlert } from 'lucide-react'
import { useCallback, useState } from 'react'
import { checkStock, createOrder } from '@/api/ordersApi'
import { FormDialog } from '@/components/common/FormDialog'
import { MoneyText } from '@/components/common/MoneyText'
import { SegmentedControl } from '@/components/common/SegmentedControl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { cartTotals, needsApproval, requestLines } from '@/lib/cart'
import { formatMoney } from '@/lib/format'

const methods = [
  { value: 'CASH', label: 'Cash', icon: Banknote },
  { value: 'CARD', label: 'Card', icon: CreditCard },
]

/** The exact total and the next round amounts people usually hand over. */
function suggestions(total) {
  const rounded = [100, 500, 1000, 5000].map((note) => Math.ceil(total / note) * note)
  return [...new Set([total, ...rounded])].slice(0, 4)
}

/** Takes payment and saves the order. `onPriceChange` is called when the menu has changed since the dishes were added. */
export function PaymentDialog({ cart, discountLimit, onClose, onPaid, onPriceChange }) {
  const { isOwner } = useAuth()
  const totals = cartTotals(cart)
  const [method, setMethod] = useState('CASH')
  const [received, setReceived] = useState('')
  const [approval, setApproval] = useState({ username: '', password: '' })
  // The server decides. This also covers a limit that was lowered after the page loaded.
  const [serverWantsApproval, setServerWantsApproval] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const stock = useApi(useCallback(() => checkStock(requestLines(cart.lines)), [cart.lines]))

  const approvalNeeded = !isOwner && (serverWantsApproval || needsApproval(totals, discountLimit))
  const cash = Number(received)
  const cashValid = /^\d{1,8}(\.\d{1,2})?$/.test(received.trim()) && cash >= totals.total
  const ready = (method === 'CARD' || cashValid) && (!approvalNeeded || (approval.username.trim() && approval.password))

  async function submit(event) {
    event.preventDefault()
    if (!ready || saving) return
    setSaving(true)
    setError(null)
    try {
      onPaid(
        await createOrder({
          requestKey: cart.requestKey,
          orderType: cart.orderType,
          customerId: cart.customer?.id,
          lines: requestLines(cart.lines),
          discount: cart.discount,
          ownerApproval: approvalNeeded ? approval : undefined,
          paymentMethod: method,
          cashReceived: method === 'CASH' ? cash : undefined,
          expectedTotal: totals.total,
        }),
      )
    } catch (e) {
      setSaving(false)
      setError(e.message)
      setApproval((a) => ({ ...a, password: '' }))
      if (e.code === 'DISCOUNT_LIMIT_EXCEEDED') setServerWantsApproval(true)
      if (e.code === 'PRICE_CHANGED' || e.code === 'ITEM_UNAVAILABLE') onPriceChange(e.message)
    }
  }

  const short = stock.data?.shortIngredients ?? []
  return (
    <FormDialog title="Take payment" onClose={() => !saving && onClose()}>
      <form className="grid gap-4" onSubmit={submit} noValidate>
        <div className="flex items-baseline justify-between rounded-lg bg-muted px-4 py-3">
          <span className="font-medium">Total to pay</span>
          <MoneyText value={totals.total} className="text-3xl font-bold" />
        </div>

        {short.length > 0 && (
          <div role="alert" className="flex gap-3 rounded-lg border border-warning/40 bg-warning/8 p-3 text-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
            <p>
              <strong className="font-semibold">Stock is short: {short.join(', ')}.</strong> Check with the kitchen. You can
              still complete the order.
            </p>
          </div>
        )}

        <SegmentedControl label="Payment method" options={methods} value={method} onChange={setMethod} />

        {method === 'CASH' ? (
          <div className="grid gap-2">
            <Label htmlFor="received">Cash received (Rs.)</Label>
            <Input
              id="received"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              value={received}
              onChange={(e) => setReceived(e.target.value)}
              className="h-14 text-2xl font-semibold tabular-nums md:text-2xl"
            />
            <div className="grid auto-cols-fr grid-flow-col gap-2">
              {suggestions(totals.total).map((amount, i) => (
                <Button key={amount} type="button" variant="outline" className="h-11 px-1" onClick={() => setReceived(String(amount))}>
                  {i === 0 ? 'Exact' : formatMoney(amount).replace('.00', '')}
                </Button>
              ))}
            </div>
            <div className="flex items-baseline justify-between px-1 pt-1" aria-live="polite">
              <span className="font-medium">Change</span>
              {received.trim() && !cashValid ? (
                <span className="text-sm text-destructive">Less than the total, or not a valid amount</span>
              ) : (
                <MoneyText value={cashValid ? (Math.round(cash * 100) - Math.round(totals.total * 100)) / 100 : 0} className="text-xl font-semibold" />
              )}
            </div>
          </div>
        ) : (
          <p className="rounded-lg border px-4 py-3 text-sm text-muted-foreground">
            Take the payment on the card machine first, then complete the order here.
          </p>
        )}

        {approvalNeeded && (
          <fieldset className="grid gap-3 rounded-lg border p-4">
            <legend className="px-1 font-medium">Owner approval</legend>
            <p className="text-sm text-muted-foreground">This discount is above the cashier limit. You stay signed in.</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1.5">
                <Label htmlFor="approver">Owner’s username</Label>
                <Input
                  id="approver"
                  autoComplete="off"
                  value={approval.username}
                  onChange={(e) => setApproval({ ...approval, username: e.target.value })}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="approver-password">Owner’s password</Label>
                <Input
                  id="approver-password"
                  type="password"
                  autoComplete="new-password"
                  value={approval.password}
                  onChange={(e) => setApproval({ ...approval, password: e.target.value })}
                />
              </div>
            </div>
          </fieldset>
        )}

        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="h-14 text-lg" disabled={!ready || saving}>
          {saving && <Loader2 className="animate-spin" />}
          Complete order
        </Button>
      </form>
    </FormDialog>
  )
}
