import { ArrowRight, PackageCheck, ShoppingCart, TriangleAlert } from 'lucide-react'
import { Link } from 'react-router'
import { getLowStock, getRevenue } from '@/api/reportsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { PageHeader } from '@/components/common/PageHeader'
import { Page } from '@/components/layout/AppLayout'
import { RevenueChart } from '@/components/reports/RevenueChart'
import { StatTile } from '@/components/reports/StatTile'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { formatPeriod } from '@/lib/dates'
import { formatMoney, formatNumber, formatPercent, today } from '@/lib/format'
import { formatQuantity } from '@/lib/units'

const loadHome = async () => {
  const date = today()
  const [day, week, lowStock] = await Promise.all([
    getRevenue({ period: 'daily', date }),
    getRevenue({ period: 'weekly', date }),
    getLowStock(),
  ])
  return { day, week, lowStock }
}

export default function HomePage() {
  const home = useApi(loadHome)
  return (
    <Page>
      <PageHeader title="Today" description={formatPeriod({ from: today(), to: today() }, 'daily')}>
        <Button asChild>
          <Link to="/orders/new">
            <ShoppingCart /> New order
          </Link>
        </Button>
      </PageHeader>
      <AsyncContent result={home}>
        {({ day, week, lowStock }) => (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <StatTile strong label="Net revenue" value={formatMoney(day.total.netRevenue)} />
              <StatTile strong label="Gross profit" value={formatMoney(day.total.profit)} note={`Margin ${formatPercent(day.total.marginPercent)}`} />
              <StatTile strong label="Orders" value={formatNumber(day.total.orders)} />
              <StatTile strong label="Discounts" value={formatMoney(day.total.discounts)} />
            </div>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
              <RevenueChart report={week} title="Net revenue this week" />
              <LowStockCard ingredients={lowStock} />
            </div>
          </>
        )}
      </AsyncContent>
    </Page>
  )
}

function LowStockCard({ ingredients }) {
  const count = ingredients.length
  const Icon = count ? TriangleAlert : PackageCheck
  return (
    <Card className="px-4">
      <h2 className="flex items-center gap-2 font-medium">
        <Icon className={count ? 'size-5 text-warning' : 'size-5 text-success'} aria-hidden />
        {count ? `${count} low ${count === 1 ? 'ingredient' : 'ingredients'}` : 'Nothing is low'}
      </h2>
      {count > 0 && (
        <ul className="divide-y">
          {ingredients.slice(0, 5).map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-2.5">
              <span>{i.name}</span>
              <span className={i.quantity < 0 ? 'font-medium text-destructive tabular-nums' : 'tabular-nums'}>
                {formatQuantity(i.quantity, i.unitType)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Button asChild variant="outline">
        <Link to={count ? '/reports/low-stock' : '/ingredients'}>
          {count ? 'See low stock' : 'See stock'} <ArrowRight />
        </Link>
      </Button>
    </Card>
  )
}
