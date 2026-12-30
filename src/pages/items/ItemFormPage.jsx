import { FieldArray } from 'formik'
import { ArrowLeft, ChefHat, Plus, Trash2 } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { getItem, listCategories, listExtras, saveItem } from '@/api/itemsApi'
import { AppForm } from '@/components/common/AppForm'
import { AsyncContent } from '@/components/common/AsyncContent'
import { FormField, NumberField } from '@/components/common/FormField'
import { PageHeader } from '@/components/common/PageHeader'
import { SelectField } from '@/components/common/SelectField'
import { StatusBadge } from '@/components/common/StatusBadge'
import { SwitchField } from '@/components/common/SwitchField'
import { RecipeEditor } from '@/components/inventory/RecipeEditor'
import { Page } from '@/components/layout/AppLayout'
import { PhotoCard } from '@/components/menu/PhotoCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useApi } from '@/hooks/useApi'
import { cn } from '@/lib/utils'
import { formatMoney } from '@/lib/format'
import { itemSchema } from '@/validation/menuSchemas'

const newVariant = { name: '', price: '', active: true }

export default function ItemFormPage() {
  const { id } = useParams()
  return <ItemForm key={id ?? 'new'} id={id} />
}

function ItemForm({ id }) {
  const navigate = useNavigate()
  const [recipeFor, setRecipeFor] = useState(null)
  const load = useCallback(
    () =>
      Promise.all([id ? getItem(id) : null, listCategories(), listExtras()]).then(([item, categories, extras]) => ({
        item,
        categories,
        extras,
      })),
    [id],
  )
  const result = useApi(load)

  return (
    <Page>
      <PageHeader title={id ? 'Edit item' : 'Add item'}>
        <Button asChild variant="outline">
          <Link to="/items">
            <ArrowLeft /> Back to menu
          </Link>
        </Button>
      </PageHeader>
      <AsyncContent result={result}>
        {({ item, categories, extras }) => {
          const recipes = new Map(item?.variants.map((v) => [v.id, v.hasRecipe]))
          const extraIds = item?.extras.map((e) => e.id) ?? []
          return (
            <AppForm
              className="grid gap-6"
              initialValues={
                item
                  ? {
                      name: item.name,
                      categoryId: String(item.category.id),
                      active: item.active,
                      fullPortion: item.fullPortion,
                      chooseInOrder: item.chooseInOrder,
                      variants: item.variants.map((v) => ({ id: v.id, name: v.name, price: String(v.price), active: v.active })),
                      extraIds,
                    }
                  : {
                      name: '',
                      categoryId: '',
                      active: true,
                      fullPortion: true,
                      chooseInOrder: false,
                      variants: [{ ...newVariant, name: 'Regular' }],
                      extraIds,
                    }
              }
              schema={itemSchema}
              submitLabel="Save item"
              onSubmit={async (values) => {
                const saved = await saveItem({ ...values, id: item?.id })
                if (item) {
                  toast.success('Item saved')
                  navigate('/items')
                } else {
                  toast.success('Item saved. Now add a photo, and a recipe for each variant.')
                  navigate(`/items/${saved.id}`, { replace: true })
                }
              }}
            >
              {({ values, setFieldValue, dirty }) => (
                <>
                  <Card>
                    <CardContent className="grid items-start gap-4 md:grid-cols-2">
                      <FormField name="name" label="Item name" placeholder="Kottu" autoFocus={!id} />
                      <SelectField
                        name="categoryId"
                        label="Category"
                        placeholder="Choose a category"
                        options={categories
                          .filter((c) => c.active || c.id === item?.category.id)
                          .map((c) => ({ value: c.id, label: c.name }))}
                        hint={categories.length ? undefined : 'Add a category on the menu page first.'}
                      />
                      <SwitchField name="active" label="Show on the order screen" />
                      <SwitchField name="fullPortion" label="Can be ordered as a full portion" />
                      <SwitchField name="chooseInOrder" label="Show once on the menu and choose the variant in the order" />
                    </CardContent>
                  </Card>

                  {item && <PhotoCard item={item} showVariants={values.chooseInOrder} />}

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Variants</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Types with their own price, such as Chicken, Egg or Veg. Enter the price of a normal portion.
                      </p>
                    </CardHeader>
                    <CardContent>
                      <FieldArray name="variants">
                        {({ push, remove }) => (
                          <div className="grid gap-4">
                            {values.variants.map((v, i) => (
                              <div key={v.id ?? `new-${i}`} className="grid items-start gap-3 border-b pb-4 md:grid-cols-[1fr_11rem_14rem_10rem]">
                                <FormField name={`variants.${i}.name`} label="Name" />
                                <NumberField name={`variants.${i}.price`} label="Price (Rs.)" />
                                <div className="md:mt-3">
                                  <SwitchField name={`variants.${i}.active`} label="For sale" />
                                </div>
                                <div className="flex items-center justify-end gap-2 md:mt-5.5">
                                  {v.id ? (
                                    <>
                                      {!recipes.get(v.id) && <StatusBadge tone="warning">None</StatusBadge>}
                                      <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                          if (dirty) toast.info('Save the item before editing its recipes.')
                                          else setRecipeFor(v)
                                        }}
                                      >
                                        <ChefHat /> Recipe
                                      </Button>
                                    </>
                                  ) : (
                                    values.variants.length > 1 && (
                                      <Button type="button" variant="ghost" size="icon" aria-label="Remove variant" onClick={() => remove(i)}>
                                        <Trash2 />
                                      </Button>
                                    )
                                  )}
                                </div>
                              </div>
                            ))}
                            <Button type="button" variant="outline" className="justify-self-start" onClick={() => push(newVariant)}>
                              <Plus /> Add variant
                            </Button>
                          </div>
                        )}
                      </FieldArray>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Extras customers can add</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {extras.length === 0 && (
                        <p className="text-sm text-muted-foreground">No extras yet. Add them from the Extras page.</p>
                      )}
                      {extras
                        .filter((e) => e.active || extraIds.includes(e.id))
                        .map((e) => {
                          const chosen = values.extraIds.includes(e.id)
                          return (
                            <button
                              key={e.id}
                              type="button"
                              aria-pressed={chosen}
                              onClick={() =>
                                setFieldValue(
                                  'extraIds',
                                  chosen ? values.extraIds.filter((x) => x !== e.id) : [...values.extraIds, e.id],
                                )
                              }
                              className={cn(
                                'h-11 rounded-full border px-4 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50',
                                chosen && 'border-primary bg-accent text-accent-foreground hover:bg-accent',
                              )}
                            >
                              {chosen ? '✓ ' : '+ '}
                              {e.name} · {formatMoney(e.price)}
                            </button>
                          )
                        })}
                    </CardContent>
                  </Card>
                </>
              )}
            </AppForm>
          )
        }}
      </AsyncContent>
      {recipeFor && (
        <RecipeEditor
          kind="variants"
          id={recipeFor.id}
          name={recipeFor.name}
          onClose={() => setRecipeFor(null)}
          onSaved={() => {
            setRecipeFor(null)
            result.reload()
          }}
        />
      )}
    </Page>
  )
}
