import { ArrowLeft, History } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { getIngredient, listCostCorrections, listMovements } from '@/api/ingredientsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/States'
import { AdjustmentDialog } from '@/components/inventory/AdjustmentDialog'
import { CostDialog } from '@/components/inventory/CostDialog'
import { IngredientDialog } from '@/components/inventory/IngredientDialog'
import { PurchaseDialog } from '@/components/inventory/PurchaseDialog'
import { StockBadge } from '@/components/inventory/StockBadge'
import { Page } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { formatDateTime, formatMoney } from '@/lib/format'
import { factor, formatQuantity, largeUnit } from '@/lib/units'

const movementNames = {
  PURCHASE: 'Purchase',
  SALE: 'Sale',
  WASTE: 'Waste',
  COUNT: 'Stock count',
  CANCEL: 'Order cancelled',
}

export default function IngredientDetailsPage() {
  const { id } = useParams()
  return <IngredientDetails key={id} id={id} />
}

function IngredientDetails({ id }) {
  const load = useCallback(
    () =>
      Promise.all([getIngredient(id), listMovements(id), listCostCorrections(id)]).then(
        ([ingredient, movements, corrections]) => ({ ingredient, movements, corrections }),
      ),
    [id],
  )
  const result = useApi(load)
  const [dialog, setDialog] = useState(null)
  const props = {
    ingredient: result.data?.ingredient,
    onClose: () => setDialog(null),
    onSaved: () => {
      setDialog(null)
      result.reload()
    },
  }

  return (
    <Page>
      <AsyncContent result={result}>
        {({ ingredient: i, movements, corrections }) => {
          const perUnit = (cost) => `${formatMoney(cost * factor(i.unitType))} / ${largeUnit(i.unitType)}`
          return (
            <>
              <PageHeader title={i.name}>
                <Button asChild variant="outline">
                  <Link to="/ingredients">
                    <ArrowLeft /> Back to stock
                  </Link>
                </Button>
                <Button variant="outline" onClick={() => setDialog('edit')}>
                  Edit
                </Button>
                <Button variant="outline" onClick={() => setDialog('adjust')}>
                  Adjust stock
                </Button>
                {i.active && <Button onClick={() => setDialog('purchase')}>Add purchase</Button>}
              </PageHeader>
              <Card>
                <CardContent className="grid gap-6 sm:grid-cols-3">
                  <div>
                    <p className="text-sm text-muted-foreground">In stock</p>
                    <p className="mt-1 mb-2 text-2xl font-semibold tabular-nums">{formatQuantity(i.quantity, i.unitType)}</p>
                    <StockBadge ingredient={i} />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Warning level</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">{formatQuantity(i.warningLevel, i.unitType)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Average cost</p>
                    <p className="mt-1 text-2xl font-semibold tabular-nums">{perUnit(i.averageCost)}</p>
                    <Button variant="link" className="h-auto p-0" onClick={() => setDialog('cost')}>
                      Correct the cost
                    </Button>
                  </div>
                </CardContent>
              </Card>
              <section className="grid gap-3">
                <h2 className="text-lg font-semibold">Stock history</h2>
                <DataTable
                  rows={movements}
                  empty={<EmptyState icon={History} title="No stock changes yet" description="Add a purchase to put this in stock." />}
                  columns={[
                    { header: 'Time', cell: (m) => formatDateTime(m.createdAt) },
                    {
                      header: 'Type',
                      cell: (m) =>
                        m.orderId ? (
                          <Link className="underline underline-offset-4" to={`/orders/${m.orderId}`}>
                            {movementNames[m.type]}
                          </Link>
                        ) : (
                          movementNames[m.type]
                        ),
                    },
                    {
                      header: 'Change',
                      numeric: true,
                      cell: (m) => `${m.quantityChange > 0 ? '+' : ''}${formatQuantity(m.quantityChange, i.unitType)}`,
                    },
                    { header: 'Cost', numeric: true, cell: (m) => perUnit(m.unitCost) },
                    { header: 'Reason', className: 'whitespace-normal', cell: (m) => m.reason },
                    { header: 'User', cell: (m) => m.username },
                  ]}
                />
              </section>
              {corrections.length > 0 && (
                <section className="grid gap-3">
                  <h2 className="text-lg font-semibold">Cost corrections</h2>
                  <DataTable
                    rows={corrections}
                    columns={[
                      { header: 'Time', cell: (c) => formatDateTime(c.createdAt) },
                      { header: 'From', numeric: true, cell: (c) => perUnit(c.oldCost) },
                      { header: 'To', numeric: true, cell: (c) => perUnit(c.newCost) },
                      { header: 'Reason', className: 'whitespace-normal', cell: (c) => c.reason },
                      { header: 'User', cell: (c) => c.username },
                    ]}
                  />
                </section>
              )}
            </>
          )
        }}
      </AsyncContent>
      {dialog === 'edit' && <IngredientDialog {...props} />}
      {dialog === 'adjust' && <AdjustmentDialog {...props} />}
      {dialog === 'cost' && <CostDialog {...props} />}
      {dialog === 'purchase' && (
        <PurchaseDialog
          ingredients={[props.ingredient]}
          ingredientId={props.ingredient.id}
          onClose={props.onClose}
          onSaved={props.onSaved}
        />
      )}
    </Page>
  )
}
