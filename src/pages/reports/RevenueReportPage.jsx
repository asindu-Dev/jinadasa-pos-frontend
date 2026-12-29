import { TriangleAlert } from 'lucide-react'
import { useCallback } from 'react'
import { Link } from 'react-router'
import { getRevenue } from '@/api/reportsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { PeriodPicker } from '@/components/reports/PeriodPicker'
import { ReportPage } from '@/components/reports/ReportPage'
import { RevenueChart } from '@/components/reports/RevenueChart'
import { StatTile } from '@/components/reports/StatTile'
import { useApi } from '@/hooks/useApi'
import { useReportPeriod } from '@/hooks/useReportPeriod'
import { formatDay, formatPeriod } from '@/lib/dates'
import { formatMoney, formatNumber, formatPercent } from '@/lib/format'
import { cn } from '@/lib/utils'

const columns = [
  { header: 'Day', cell: (d) => <span className="font-medium">{formatDay(d.date)}</span> },
  { header: 'Orders', numeric: true, cell: (d) => formatNumber(d.figures.orders) },
  { header: 'Gross sales', numeric: true, cell: (d) => <MoneyText value={d.figures.grossSales} /> },
  { header: 'Discounts', numeric: true, cell: (d) => <MoneyText value={d.figures.discounts} /> },
  { header: 'Net revenue', numeric: true, cell: (d) => <MoneyText value={d.figures.netRevenue} /> },
  { header: 'Ingredient cost', numeric: true, cell: (d) => <MoneyText value={d.figures.cost} /> },
  { header: 'Gross profit', numeric: true, cell: (d) => <MoneyText value={d.figures.profit} /> },
  { header: 'Margin', numeric: true, cell: (d) => formatPercent(d.figures.marginPercent) },
]

export default function RevenueReportPage() {
  const [value, change] = useReportPeriod()
  const report = useApi(useCallback(() => getRevenue(value), [value]))
  return (
    <ReportPage title="Revenue report">
      <PeriodPicker value={value} onChange={change} />
      <AsyncContent result={report}>
        {(data) => {
          const { total, days } = data
          return (
            <div className={cn('grid gap-6 transition-opacity', report.loading && 'opacity-60')} aria-busy={report.loading}>
              <h2 className="text-lg font-medium">{formatPeriod(data, value.period)}</h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <StatTile strong label="Net revenue" value={formatMoney(total.netRevenue)} note={`${formatNumber(total.orders)} orders`} />
                <StatTile strong label="Gross profit" value={formatMoney(total.profit)} note={`Margin ${formatPercent(total.marginPercent)}`} />
                <StatTile label="Ingredient cost" value={formatMoney(total.cost)} />
                <StatTile label="Waste cost" value={formatMoney(data.wasteCost)} note="Not deducted from profit" />
              </div>
              {data.unitsWithoutRecipe > 0 && (
                <p className="flex gap-3 rounded-lg bg-warning/8 p-4">
                  <TriangleAlert className="size-5 shrink-0 text-warning" aria-hidden />
                  <span>
                    {formatNumber(data.unitsWithoutRecipe)} portions were sold without a recipe, so the real profit is lower than
                    shown.{' '}
                    <Link to="/items" className="font-medium underline underline-offset-4 print:hidden">
                      Add recipes
                    </Link>
                  </span>
                </p>
              )}
              {value.period !== 'daily' && days.length > 0 && <RevenueChart report={data} />}
              <DataTable
                rows={days}
                rowKey={(d) => d.date}
                columns={columns}
                footer={
                  value.period !== 'daily' && [
                    'Total',
                    formatNumber(total.orders),
                    formatMoney(total.grossSales),
                    formatMoney(total.discounts),
                    formatMoney(total.netRevenue),
                    formatMoney(total.cost),
                    formatMoney(total.profit),
                    formatPercent(total.marginPercent),
                  ]
                }
              />
              <p className="text-sm text-muted-foreground">
                Gross profit is net revenue less ingredient cost. Gas, salaries, rent and waste are not deducted. Cancelled orders
                are not included.
              </p>
            </div>
          )
        }}
      </AsyncContent>
    </ReportPage>
  )
}
