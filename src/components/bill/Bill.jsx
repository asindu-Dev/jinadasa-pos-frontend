import { dishName } from '@/lib/cart'
import { formatAmount, formatBillNumber, formatDateTime, formatMoney, formatNumber } from '@/lib/format'
import { cn } from '@/lib/utils'

const Row = ({ label, value, className }) => (
  <div className={cn('flex justify-between gap-3', className)}>
    <span>{label}</span>
    <span className="whitespace-nowrap tabular-nums">{value}</span>
  </div>
)

const Rule = () => <hr className="my-1.5 border-t border-dashed border-black" />

const typeNames = { DINE_IN: 'Dine-in', TAKEAWAY: 'Takeaway' }

/** The bill for an 80 mm printer. Black on white, because thermal printers have no other colours. */
export function Bill({ order, settings, reprint }) {
  const mark = order.status === 'CANCELLED' ? 'CANCELLED' : reprint ? 'REPRINT' : null
  return (
    <div className="w-[80mm] bg-white px-[4mm] py-[5mm] text-[12px] leading-snug text-black">
      <div className="text-center">
        <p className="text-[18px] leading-tight font-bold">{settings.hotelName}</p>
        {settings.address && <p>{settings.address}</p>}
        {settings.phone && <p>{settings.phone}</p>}
        {mark && <p className="mt-1.5 border border-black py-0.5 font-bold tracking-widest">{mark}</p>}
      </div>
      <Rule />
      <Row label={`Bill: ${formatBillNumber(order.billNumber)}`} value={formatDateTime(order.completedAt)} />
      <Row label={`Cashier: ${order.cashier}`} value={typeNames[order.orderType]} />
      {order.customer && <p>Customer: {order.customer.name}</p>}
      <Rule />
      <ul className="grid gap-1.5">
        {order.lines.map((l) => (
          <li key={l.id}>
            <p className="font-semibold">{dishName(l.itemName, l.variantName)}</p>
            <Row label={`${l.quantity} x ${formatAmount(l.unitPrice)}`} value={formatAmount(l.dishAmount)} className="pl-2" />
            {l.extras.map((e) => (
              <Row
                key={e.name}
                label={`+ ${e.name} ${e.quantity} x ${formatAmount(e.unitPrice)}`}
                value={formatAmount(e.amount)}
                className="pl-2"
              />
            ))}
          </li>
        ))}
      </ul>
      <Rule />
      <Row label="Subtotal" value={formatAmount(order.subtotal)} />
      {order.discountAmount > 0 && (
        <Row
          label={order.discountType === 'PERCENT' ? `Discount (${formatNumber(order.discountValue)}%)` : 'Discount'}
          value={`-${formatAmount(order.discountAmount)}`}
        />
      )}
      <Row label="TOTAL" value={formatMoney(order.total)} className="my-1 text-[16px] font-bold" />
      {order.paymentMethod === 'CASH' ? (
        <>
          <Row label="Cash" value={formatAmount(order.cashReceived)} />
          <Row label="Change" value={formatAmount(order.change)} />
        </>
      ) : (
        <Row label="Card" value={formatAmount(order.total)} />
      )}
      <Rule />
      {settings.footerMessage && <p className="text-center">{settings.footerMessage}</p>}
    </div>
  )
}
