import { ArrowLeft, Ban, Printer } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { cancelOrder, getOrder } from '@/api/ordersApi'
import { getSettings } from '@/api/settingsApi'
import { Bill } from '@/components/bill/Bill'
import { PrintedBill } from '@/components/bill/PrintedBill'
import { printBill } from '@/components/bill/printBill'
import { AppForm } from '@/components/common/AppForm'
import { AsyncContent } from '@/components/common/AsyncContent'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField } from '@/components/common/FormField'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { Page } from '@/components/layout/AppLayout'
import { orderTypeNames, paymentNames } from '@/components/orders/orderLabels'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { useAuth } from '@/hooks/useAuth'
import { formatBillNumber, formatDateTime, formatPercent } from '@/lib/format'
import { cancelSchema } from '@/validation/orderSchemas'

export default function OrderDetailsPage() {
  const { id } = useParams()
  return <OrderDetails key={id} id={id} />
}

function OrderDetails({ id }) {
  const { isOwner } = useAuth()
  const [cancelling, setCancelling] = useState(false)
  const load = useCallback(
    () => Promise.all([getOrder(id), getSettings()]).then(([order, settings]) => ({ order, settings })),
    [id],
  )
  const result = useApi(load)

  return (
    <Page>
      <AsyncContent result={result}>
        {({ order, settings }) => {
          const cancelled = order.status === 'CANCELLED'
          const details = [
            ['Status', cancelled ? <StatusBadge tone="bad">Cancelled</StatusBadge> : <StatusBadge tone="good">Paid</StatusBadge>],
            ['Time', formatDateTime(order.completedAt)],
            ['Type', orderTypeNames[order.orderType]],
            ['Cashier', order.cashier],
            [
              'Customer',
              order.customer ? (
                <Link className="underline underline-offset-4" to={`/customers/${order.customer.id}`}>
                  {order.customer.name}
                </Link>
              ) : (
                'Walk-in'
              ),
            ],
            ['Payment', paymentNames[order.paymentMethod]],
            ['Total', <MoneyText key="total" value={order.total} />],
            order.discountApprovedBy && ['Discount approved by', order.discountApprovedBy],
            isOwner && !cancelled && ['Ingredient cost', <MoneyText key="cost" value={order.cost} />],
            isOwner && !cancelled && ['Gross profit', <MoneyText key="profit" value={order.profit} />],
            isOwner && !cancelled && ['Margin', formatPercent(order.marginPercent)],
            cancelled && ['Cancelled by', `${order.cancelledBy}, ${formatDateTime(order.cancelledAt)}`],
            cancelled && ['Reason', order.cancelReason],
          ].filter(Boolean)
          return (
            <>
              <PageHeader title={`Bill ${formatBillNumber(order.billNumber)}`}>
                <Button asChild variant="outline">
                  <Link to="/orders">
                    <ArrowLeft /> Back to orders
                  </Link>
                </Button>
                {isOwner && !cancelled && (
                  <Button variant="destructive" onClick={() => setCancelling(true)}>
                    <Ban /> Cancel order
                  </Button>
                )}
                <Button onClick={printBill}>
                  <Printer /> Reprint bill
                </Button>
              </PageHeader>
              <div className="grid items-start gap-6 lg:grid-cols-[1fr_auto]">
                <Card>
                  <CardContent>
                    <dl className="divide-y">
                      {details.map(([label, value]) => (
                        <div key={label} className="flex justify-between gap-6 py-2.5">
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="text-right font-medium">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
                <div className="rounded-xl border bg-muted p-4">
                  <div className="shadow-sm">
                    <Bill order={order} settings={settings} reprint />
                  </div>
                </div>
              </div>
              <PrintedBill order={order} settings={settings} reprint />
            </>
          )
        }}
      </AsyncContent>
      {cancelling && (
        <FormDialog
          title="Cancel this order?"
          description="The ingredients go back into stock and the order leaves the reports. This cannot be undone."
          onClose={() => setCancelling(false)}
        >
          <p className="rounded-lg bg-warning/8 p-3 text-sm">
            If the food was already cooked, record its ingredients as waste on the Stock page afterwards.
          </p>
          <AppForm
            initialValues={{ reason: '' }}
            schema={cancelSchema}
            submitLabel="Cancel this order"
            onSubmit={async ({ reason }) => {
              await cancelOrder(id, reason)
              toast.success('Order cancelled')
              setCancelling(false)
              result.reload()
            }}
          >
            <FormField name="reason" label="Reason" autoFocus />
          </AppForm>
        </FormDialog>
      )}
    </Page>
  )
}
