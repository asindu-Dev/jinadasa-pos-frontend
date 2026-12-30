import { Plus, Tags, UtensilsCrossed } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { listCategories, listItems } from '@/api/itemsApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchBox } from '@/components/common/SearchBox'
import { EmptyState } from '@/components/common/States'
import { ActiveBadge, StatusBadge } from '@/components/common/StatusBadge'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { CategoriesDialog } from '@/components/menu/CategoriesDialog'
import { ItemPhoto } from '@/components/menu/ItemPhoto'
import { Button } from '@/components/ui/button'
import { NativeSelect } from '@/components/ui/native-select'
import { useApi } from '@/hooks/useApi'
import { formatMoney } from '@/lib/format'
import { menuTabs } from './menuTabs'

function priceRange(variants) {
  const prices = variants.map((v) => v.price)
  const [low, high] = [Math.min(...prices), Math.max(...prices)]
  return low === high ? formatMoney(low) : `${formatMoney(low)} to ${formatMoney(high)}`
}

export default function ItemsPage() {
  const items = useApi(listItems)
  const categories = useApi(listCategories)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showCategories, setShowCategories] = useState(false)

  const matches = (i) =>
    i.name.toLowerCase().includes(search.trim().toLowerCase()) && (!category || String(i.category.id) === category)

  return (
    <Page>
      <PageHeader title="Menu">
        <Button variant="outline" onClick={() => setShowCategories(true)} disabled={!categories.data}>
          <Tags /> Categories
        </Button>
        <Button asChild>
          <Link to="/items/new">
            <Plus /> Add item
          </Link>
        </Button>
      </PageHeader>
      <SectionTabs tabs={menuTabs} />
      <div className="flex gap-3">
        <SearchBox value={search} onChange={setSearch} label="Search items" className="w-72" />
        <NativeSelect aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="w-52 bg-card">
          <option value="">All categories</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </NativeSelect>
      </div>
      <AsyncContent result={items}>
        {(rows) => (
          <DataTable
            rows={rows.filter(matches)}
            empty={
              rows.length ? (
                <EmptyState icon={UtensilsCrossed} title="No items match" description="Try another name or category." />
              ) : (
                <EmptyState icon={UtensilsCrossed} title="No items yet" description="Add a category, then your first dish." />
              )
            }
            columns={[
              {
                header: 'Item',
                cell: (i) => (
                  <span className="flex items-center gap-3 font-medium">
                    <ItemPhoto item={i} className="h-10 w-14 rounded-md" />
                    {i.name}
                  </span>
                ),
              },
              { header: 'Category', cell: (i) => i.category.name },
              { header: 'Variants', className: 'whitespace-normal', cell: (i) => i.variants.map((v) => v.name).join(', ') },
              { header: 'Price', numeric: true, cell: (i) => priceRange(i.variants) },
              {
                header: 'Status',
                cell: (i) => (
                  <span className="flex gap-1.5">
                    <ActiveBadge active={i.active} />
                    {i.variants.some((v) => v.active && !v.hasRecipe) && <StatusBadge tone="warning">No recipe</StatusBadge>}
                  </span>
                ),
              },
              {
                header: <span className="sr-only">Actions</span>,
                className: 'text-right',
                cell: (i) => (
                  <Button asChild variant="outline" size="sm">
                    <Link to={`/items/${i.id}`} aria-label={`Edit ${i.name}`}>
                      Edit
                    </Link>
                  </Button>
                ),
              },
            ]}
          />
        )}
      </AsyncContent>
      {showCategories && (
        <CategoriesDialog
          categories={categories.data}
          onClose={() => setShowCategories(false)}
          onChanged={() => {
            categories.reload()
            items.reload()
          }}
        />
      )}
    </Page>
  )
}
