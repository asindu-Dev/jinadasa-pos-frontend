import { ArrowLeft, ReceiptText } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getCustomer, listCustomerOrders } from '@/api/customersApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { FormDialog } from '@/components/common/FormDialog'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/States'
import { CustomerForm } from '@/components/customers/CustomerForm'
import { Page } from '@/components/layout/AppLayout'
import { OrderTable } from '@/components/orders/OrderTable'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'

export default function CustomerDetailsPage() {
  const { id } = useParams()
  return <CustomerDetails key={id} id={id} />
}

function CustomerDetails({ id }) {
  const [editing, setEditing] = useState(false)
  const load = useCallback(
    () => Promise.all([getCustomer(id), listCustomerOrders(id)]).then(([details, orders]) => ({ ...details, orders })),
    [id],
  )
  const result = useApi(load)

  return (
    <Page>
      <AsyncContent result={result}>
        {({ customer, totalSpent, orders }) => (
          <>
            <PageHeader title={customer.name} description={customer.note}>
              <Button asChild variant="outline">
                <Link to="/customers">
                  <ArrowLeft /> Back to customers
                </Link>
              </Button>
              <Button onClick={() => setEditing(true)}>Edit</Button>
            </PageHeader>
            <Card>
              <CardContent className="flex flex-wrap gap-12">
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">{customer.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total spent</p>
                  <MoneyText value={totalSpent} className="mt-1 block text-2xl font-semibold" />
                </div>
              </CardContent>
            </Card>
            <OrderTable orders={orders} empty={<EmptyState icon={ReceiptText} title="No orders yet" />} />
            {editing && (
              <FormDialog title="Edit customer" onClose={() => setEditing(false)}>
                <CustomerForm
                  customer={customer}
                  onCancel={() => setEditing(false)}
                  onSaved={() => {
                    setEditing(false)
                    result.reload()
                  }}
                />
              </FormDialog>
            )}
          </>
        )}
      </AsyncContent>
    </Page>
  )
}
