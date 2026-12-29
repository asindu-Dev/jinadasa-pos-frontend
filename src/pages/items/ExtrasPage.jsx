import { ChefHat, CirclePlus, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { listExtras, saveExtra } from '@/api/itemsApi'
import { AppForm } from '@/components/common/AppForm'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField, NumberField } from '@/components/common/FormField'
import { MoneyText } from '@/components/common/MoneyText'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/States'
import { ActiveBadge, StatusBadge } from '@/components/common/StatusBadge'
import { SwitchField } from '@/components/common/SwitchField'
import { RecipeEditor } from '@/components/inventory/RecipeEditor'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { extraSchema } from '@/validation/menuSchemas'
import { menuTabs } from './menuTabs'

export default function ExtrasPage() {
  const extras = useApi(listExtras)
  const [editing, setEditing] = useState(null)
  const [recipeFor, setRecipeFor] = useState(null)

  return (
    <Page>
      <PageHeader title="Menu">
        <Button onClick={() => setEditing({ name: '', price: '', active: true })}>
          <Plus /> Add extra
        </Button>
      </PageHeader>
      <SectionTabs tabs={menuTabs} />
      <AsyncContent result={extras}>
        {(rows) => (
          <DataTable
            rows={rows}
            empty={
              <EmptyState
                icon={CirclePlus}
                title="No extras yet"
                description="Extras are added to a dish, such as an extra egg. Choose which dishes allow them on each item’s page."
              />
            }
            columns={[
              { header: 'Extra', cell: (e) => <span className="font-medium">{e.name}</span> },
              { header: 'Price', numeric: true, cell: (e) => <MoneyText value={e.price} /> },
              {
                header: 'Status',
                cell: (e) => (
                  <span className="flex gap-1.5">
                    <ActiveBadge active={e.active} />
                    {e.active && !e.hasRecipe && <StatusBadge tone="warning">No recipe</StatusBadge>}
                  </span>
                ),
              },
              {
                header: <span className="sr-only">Actions</span>,
                className: 'text-right',
                cell: (e) => (
                  <span className="inline-flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setRecipeFor(e)}>
                      <ChefHat /> Recipe
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setEditing({ ...e, price: String(e.price) })}>
                      Edit
                    </Button>
                  </span>
                ),
              },
            ]}
          />
        )}
      </AsyncContent>
      {editing && (
        <FormDialog title={editing.id ? 'Edit extra' : 'Add extra'} onClose={() => setEditing(null)}>
          <AppForm
            initialValues={editing}
            schema={extraSchema}
            submitLabel="Save extra"
            onCancel={() => setEditing(null)}
            onSubmit={async (values) => {
              await saveExtra({ ...values, id: editing.id })
              toast.success('Extra saved')
              setEditing(null)
              extras.reload()
            }}
          >
            <FormField name="name" label="Name" placeholder="Extra egg" autoFocus />
            <NumberField name="price" label="Price (Rs.)" />
            <SwitchField name="active" label="For sale" />
          </AppForm>
        </FormDialog>
      )}
      {recipeFor && (
        <RecipeEditor
          kind="extras"
          id={recipeFor.id}
          name={recipeFor.name}
          onClose={() => setRecipeFor(null)}
          onSaved={() => {
            setRecipeFor(null)
            extras.reload()
          }}
        />
      )}
    </Page>
  )
}
