import { Plus, ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { listIngredients, listPurchases } from '@/api/ingredientsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/States'
import { PurchaseDialog } from '@/components/inventory/PurchaseDialog'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { formatQuantity } from '@/lib/units'
import { stockTabs } from './stockTabs'

export default function PurchasesPage() {
  const purchases = useApi(listPurchases)
  const ingredients = useApi(listIngredients)
  const [adding, setAdding] = useState(false)

  return (
    <Page>
      <PageHeader title="Stock">
        <Button onClick={() => setAdding(true)} disabled={!ingredients.data}>
          <Plus /> Add purchase
        </Button>
      </PageHeader>
      <SectionTabs tabs={stockTabs} />
      <AsyncContent result={purchases}>
        {(rows) => (
          <DataTable
            rows={rows}
            empty={
              <EmptyState
                icon={ShoppingBasket}
                title="No purchases yet"
                description="Add what you buy, with its price, to update stock and costs."
              />
            }
            columns={[
              { header: 'Date', cell: (p) => p.purchaseDate },
              { header: 'Ingredient', cell: (p) => <span className="font-medium">{p.ingredientName}</span> },
              { header: 'Quantity', numeric: true, cell: (p) => formatQuantity(p.quantity, p.unitType) },
              { header: 'Total price', numeric: true, cell: (p) => <MoneyText value={p.totalPrice} /> },
              { header: 'Supplier', cell: (p) => p.supplier },
              { header: 'Note', className: 'whitespace-normal', cell: (p) => p.note },
              { header: 'User', cell: (p) => p.username },
            ]}
          />
        )}
      </AsyncContent>
      {adding && (
        <PurchaseDialog
          ingredients={ingredients.data}
          onClose={() => setAdding(false)}
          onSaved={() => {
            setAdding(false)
            purchases.reload()
          }}
        />
      )}
    </Page>
  )
}
