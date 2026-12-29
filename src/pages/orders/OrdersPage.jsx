import { ChevronLeft, ChevronRight, ReceiptText } from 'lucide-react'
import { useCallback, useState } from 'react'
import { searchOrders } from '@/api/ordersApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchBox } from '@/components/common/SearchBox'
import { EmptyState } from '@/components/common/States'
import { Page } from '@/components/layout/AppLayout'
import { OrderTable } from '@/components/orders/OrderTable'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useApi } from '@/hooks/useApi'
import { useDebounced } from '@/hooks/useDebounced'
import { formatNumber, today } from '@/lib/format'

export default function OrdersPage() {
  const [filter, setFilter] = useState({ date: today(), search: '', page: 0 })
  const settled = useDebounced(filter)
  const orders = useApi(useCallback(() => searchOrders(settled), [settled]))
  const change = (values) => setFilter({ ...filter, page: 0, ...values })

  return (
    <Page>
      <PageHeader title="Orders" />
      <div className="flex flex-wrap gap-3">
        <SearchBox
          value={filter.search}
          onChange={(search) => change({ search })}
          label="Bill number, customer or phone"
          className="w-80"
        />
        <Input
          type="date"
          aria-label="Date"
          value={filter.date}
          max={today()}
          onChange={(e) => change({ date: e.target.value })}
          className="w-44 bg-card"
        />
        <Button variant="outline" disabled={!filter.date} onClick={() => change({ date: '' })}>
          All dates
        </Button>
      </div>
      <AsyncContent result={orders}>
        {({ content, page, totalPages, totalElements }) => (
          <>
            <OrderTable
              orders={content}
              empty={<EmptyState icon={ReceiptText} title="No orders found" description="Try all dates, or another search." />}
            />
            {totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  Page {page + 1} of {totalPages}, {formatNumber(totalElements)} orders
                </p>
                <div className="flex gap-2">
                  <Button variant="outline" disabled={page === 0} onClick={() => change({ page: page - 1 })}>
                    <ChevronLeft /> Newer
                  </Button>
                  <Button variant="outline" disabled={page + 1 >= totalPages} onClick={() => change({ page: page + 1 })}>
                    Older <ChevronRight />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </AsyncContent>
    </Page>
  )
}
