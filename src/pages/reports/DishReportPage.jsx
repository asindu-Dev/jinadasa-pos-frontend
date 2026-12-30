import { ChartColumn } from 'lucide-react'
import { useCallback } from 'react'
import { getDishSales } from '@/api/reportsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { EmptyState } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { PeriodPicker } from '@/components/reports/PeriodPicker'
import { ReportPage } from '@/components/reports/ReportPage'
import { useApi } from '@/hooks/useApi'
import { useReportPeriod } from '@/hooks/useReportPeriod'
import { dishName } from '@/lib/cart'
import { formatPeriod } from '@/lib/dates'
import { formatNumber, formatPercent } from '@/lib/format'
import { cn } from '@/lib/utils'

const dishColumns = [
  {
    header: 'Dish',
    cell: (d) => (
      <span className="flex items-center gap-2 font-medium">
        {dishName(d)}
        {d.soldWithoutRecipe && <StatusBadge tone="warning">No recipe</StatusBadge>}
      </span>
    ),
  },
  { header: 'Sold', numeric: true, cell: (d) => formatNumber(d.quantity) },
  { header: 'Net revenue', numeric: true, cell: (d) => <MoneyText value={d.netRevenue} /> },
  { header: 'Ingredient cost', numeric: true, cell: (d) => <MoneyText value={d.cost} /> },
  { header: 'Gross profit', numeric: true, cell: (d) => <MoneyText value={d.profit} /> },
  { header: 'Margin', numeric: true, cell: (d) => formatPercent(d.marginPercent) },
]

const extraColumns = [
  { header: 'Extra', cell: (e) => <span className="font-medium">{e.name}</span> },
  { header: 'Sold', numeric: true, cell: (e) => formatNumber(e.quantity) },
  { header: 'Sales before discount', numeric: true, cell: (e) => <MoneyText value={e.sales} /> },
]

export default function DishReportPage() {
  const [value, change] = useReportPeriod()
  const report = useApi(useCallback(() => getDishSales(value), [value]))
  return (
    <ReportPage title="Sales by dish">
      <PeriodPicker value={value} onChange={change} />
      <AsyncContent result={report}>
        {(data) => (
          <div className={cn('grid gap-6 transition-opacity', report.loading && 'opacity-60')} aria-busy={report.loading}>
            <h2 className="text-lg font-medium">{formatPeriod(data, value.period)}</h2>
            <DataTable
              rows={data.dishes}
              rowKey={(d) => `${d.variantId}-${d.fullPortion}`}
              columns={dishColumns}
              empty={<EmptyState icon={ChartColumn} title="No sales in this period" description="Choose another date or period." />}
            />
            {data.extras.length > 0 && (
              <section className="grid gap-3">
                <h2 className="text-lg font-medium">Extras</h2>
                <DataTable rows={data.extras} rowKey={(e) => e.extraId} columns={extraColumns} />
              </section>
            )}
            <p className="text-sm text-muted-foreground">
              Dish figures include their extras, after discount. Gross profit does not deduct gas, salaries, rent or waste.
            </p>
          </div>
        )}
      </AsyncContent>
    </ReportPage>
  )
}
