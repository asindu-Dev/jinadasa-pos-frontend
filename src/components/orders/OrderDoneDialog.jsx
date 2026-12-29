import { CircleCheck, Printer } from 'lucide-react'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Bill } from '@/components/bill/Bill'
import { PrintedBill } from '@/components/bill/PrintedBill'
import { printBill } from '@/components/bill/printBill'
import { FormDialog } from '@/components/common/FormDialog'
import { MoneyText } from '@/components/common/MoneyText'
import { Button } from '@/components/ui/button'
import { formatBillNumber } from '@/lib/format'

/** Shown after an order is saved. The page has already opened the first print window. */
export function OrderDoneDialog({ order, settings, onClose }) {
  const [reprint, setReprint] = useState(false)
  return (
    <FormDialog title={`Bill ${formatBillNumber(order.billNumber)} saved`} onClose={onClose}>
      <div className="flex items-center gap-3 rounded-lg bg-success/10 px-4 py-3 text-success">
        <CircleCheck className="size-6" aria-hidden />
        <span className="font-medium">{order.paymentMethod === 'CASH' ? 'Change to give' : 'Paid by card'}</span>
        <MoneyText value={order.paymentMethod === 'CASH' ? order.change : order.total} className="ml-auto text-2xl font-bold" />
      </div>
      <div className="max-h-[45vh] overflow-y-auto rounded-lg border bg-muted py-3">
        <div className="mx-auto w-fit shadow-sm">
          <Bill order={order} settings={settings} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="lg"
          onClick={() => {
            flushSync(() => setReprint(true))
            printBill()
          }}
        >
          <Printer /> Print again
        </Button>
        <Button size="lg" autoFocus onClick={onClose}>
          New order
        </Button>
      </div>
      <PrintedBill order={order} settings={settings} reprint={reprint} />
    </FormDialog>
  )
}
