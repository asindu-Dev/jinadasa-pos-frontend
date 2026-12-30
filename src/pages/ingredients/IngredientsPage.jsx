import { Boxes, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { listIngredients } from '@/api/ingredientsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchBox } from '@/components/common/SearchBox'
import { EmptyState } from '@/components/common/States'
import { StatusBadge } from '@/components/common/StatusBadge'
import { AdjustmentDialog } from '@/components/inventory/AdjustmentDialog'
import { IngredientDialog } from '@/components/inventory/IngredientDialog'
import { StockBadge } from '@/components/inventory/StockBadge'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { formatMoney } from '@/lib/format'
import { factor, formatQuantity, largeUnit } from '@/lib/units'
import { stockTabs } from './stockTabs'

export default function IngredientsPage() {
  const ingredients = useApi(listIngredients)
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const [adjusting, setAdjusting] = useState(null)
  const done = () => {
    setAdding(false)
    setAdjusting(null)
    ingredients.reload()
  }

  return (
    <Page>
      <PageHeader title="Stock">
        <Button onClick={() => setAdding(true)}>
          <Plus /> Add ingredient
        </Button>
      </PageHeader>
      <SectionTabs tabs={stockTabs} />
      <SearchBox value={search} onChange={setSearch} label="Search ingredients" className="w-72" />
      <AsyncContent result={ingredients}>
        {(rows) => (
          <DataTable
            rows={rows.filter((i) => i.name.toLowerCase().includes(search.trim().toLowerCase()))}
            empty={
              <EmptyState
                icon={Boxes}
                title={rows.length ? 'No ingredients match' : 'No ingredients yet'}
                description={rows.length ? 'Try another name.' : 'Add rice, chicken, eggs and the other things you buy.'}
              />
            }
            columns={[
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
              {
                header: 'Average cost',
                numeric: true,
                cell: (i) => `${formatMoney(i.averageCost * factor(i.unitType))} / ${largeUnit(i.unitType)}`,
              },
              { header: 'Status', cell: (i) => (i.active ? <StockBadge ingredient={i} /> : <StatusBadge>Inactive</StatusBadge>) },
              {
                header: <span className="sr-only">Actions</span>,
                className: 'text-right',
                cell: (i) => (
                  <Button variant="outline" size="sm" onClick={() => setAdjusting(i)} aria-label={`Adjust ${i.name}`}>
                    Adjust
                  </Button>
                ),
              },
            ]}
          />
        )}
      </AsyncContent>
      {adding && <IngredientDialog onClose={() => setAdding(false)} onSaved={done} />}
      {adjusting && <AdjustmentDialog ingredient={adjusting} onClose={() => setAdjusting(null)} onSaved={done} />}
    </Page>
  )
}
