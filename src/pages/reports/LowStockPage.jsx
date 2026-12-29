import { PackageCheck } from 'lucide-react'
import { Link } from 'react-router'
import { getLowStock } from '@/api/reportsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { EmptyState } from '@/components/common/States'
import { StockBadge } from '@/components/inventory/StockBadge'
import { ReportPage } from '@/components/reports/ReportPage'
import { useApi } from '@/hooks/useApi'
import { formatQuantity } from '@/lib/units'

const columns = [
  {
    header: 'Ingredient',
    cell: (i) => (
      <Link className="font-medium underline-offset-4 hover:underline" to={`/ingredients/${i.id}`}>
        {i.name}
      </Link>
    ),
  },
  { header: 'In stock', numeric: true, cell: (i) => formatQuantity(i.quantity, i.unitType) },
  { header: 'Warn at', numeric: true, cell: (i) => formatQuantity(i.warningLevel, i.unitType) },
  { header: 'Status', cell: (i) => <StockBadge ingredient={i} /> },
]

export default function LowStockPage() {
  const ingredients = useApi(getLowStock)
  return (
    <ReportPage title="Low stock report">
      <AsyncContent result={ingredients}>
        {(rows) => (
          <DataTable
            rows={rows}
            columns={columns}
            rowClassName={(i) => i.quantity < 0 && 'bg-destructive/5'}
            empty={
              <EmptyState icon={PackageCheck} title="Nothing is low" description="Every ingredient is above its warning level." />
            }
          />
        )}
      </AsyncContent>
    </ReportPage>
  )
}
