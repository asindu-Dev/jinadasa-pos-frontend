import { Link } from 'react-router'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { formatBillNumber, formatDateTime } from '@/lib/format'
import { orderTypeNames, paymentNames } from './orderLabels'

export function OrderTable({ orders, empty }) {
  return (
    <DataTable
      rows={orders}
      empty={empty}
      columns={[
        {
          header: 'Bill',
          cell: (o) => (
            <Link className="font-medium underline-offset-4 hover:underline" to={`/orders/${o.id}`}>
              {formatBillNumber(o.billNumber)}
            </Link>
          ),
        },
        { header: 'Time', cell: (o) => formatDateTime(o.completedAt) },
        { header: 'Customer', cell: (o) => o.customerName ?? <span className="text-muted-foreground">Walk-in</span> },
        { header: 'Type', cell: (o) => orderTypeNames[o.orderType] },
        { header: 'Payment', cell: (o) => paymentNames[o.paymentMethod] },
        { header: 'Cashier', cell: (o) => o.cashier },
        {
          header: 'Total',
          numeric: true,
          cell: (o) => <MoneyText value={o.total} className={o.status === 'CANCELLED' ? 'line-through opacity-60' : 'font-medium'} />,
        },
        {
          header: 'Status',
          cell: (o) => (o.status === 'CANCELLED' ? <StatusBadge tone="bad">Cancelled</StatusBadge> : <StatusBadge tone="good">Paid</StatusBadge>),
        },
      ]}
    />
  )
}
