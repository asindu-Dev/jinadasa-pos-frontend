import { FieldArray } from 'formik'
import { Plus, Trash2 } from 'lucide-react'
import { useCallback } from 'react'
import { toast } from 'sonner'
import { listIngredients } from '@/api/ingredientsApi'
import { getRecipe, saveRecipe } from '@/api/itemsApi'
import { AppForm } from '@/components/common/AppForm'
import { AsyncContent } from '@/components/common/AsyncContent'
import { FormDialog } from '@/components/common/FormDialog'
import { NumberField } from '@/components/common/FormField'
import { MoneyText } from '@/components/common/MoneyText'
import { SelectField } from '@/components/common/SelectField'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { smallUnit } from '@/lib/units'
import { recipeSchema } from '@/validation/menuSchemas'

/** Edits the ingredients of one portion. kind is "variants" or "extras". */
export function RecipeEditor({ kind, id, name, onClose, onSaved }) {
  const load = useCallback(
    () => Promise.all([getRecipe(kind, id), listIngredients()]).then(([recipe, ingredients]) => ({ recipe, ingredients })),
    [kind, id],
  )
  const result = useApi(load)

  return (
    <FormDialog
      title={`Recipe: ${name}`}
      description="Ingredients used for one portion. For batch cooking, enter the average per plate."
      className="sm:max-w-2xl"
      onClose={onClose}
    >
      <AsyncContent result={result} rows={3}>
        {({ recipe, ingredients }) => {
          const byId = new Map(ingredients.map((i) => [String(i.id), i]))
          const options = ingredients.filter((i) => i.active).map((i) => ({ value: i.id, label: i.name }))
          return (
            <AppForm
              initialValues={{
                lines: recipe.lines.map((l) => ({ ingredientId: String(l.ingredientId), quantity: String(l.quantity) })),
              }}
              schema={recipeSchema}
              submitLabel="Save recipe"
              onCancel={onClose}
              onSubmit={async ({ lines }) => {
                await saveRecipe(kind, id, lines)
                toast.success('Recipe saved')
                onSaved()
              }}
            >
              {({ values }) => {
                const cost = values.lines.reduce(
                  (sum, l) => sum + (Number(l.quantity) || 0) * (byId.get(String(l.ingredientId))?.averageCost ?? 0),
                  0,
                )
                return (
                  <>
                    <FieldArray name="lines">
                      {({ push, remove }) => (
                        <div className="grid gap-3">
                          {values.lines.map((line, i) => (
                            <div key={i} className="grid grid-cols-[1fr_10rem_auto] items-start gap-2">
                              <SelectField
                                name={`lines.${i}.ingredientId`}
                                label="Ingredient"
                                placeholder="Choose an ingredient"
                                options={options}
                              />
                              <NumberField
                                name={`lines.${i}.quantity`}
                                label="Quantity"
                                unit={smallUnit(byId.get(String(line.ingredientId))?.unitType)}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="mt-5.5"
                                aria-label={`Remove ingredient ${i + 1}`}
                                onClick={() => remove(i)}
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          ))}
                          {values.lines.length === 0 && (
                            <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                              Without a recipe, sales do not reduce stock and profit looks too high.
                            </p>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            className="justify-self-start"
                            onClick={() => push({ ingredientId: '', quantity: '' })}
                          >
                            <Plus /> Add ingredient
                          </Button>
                        </div>
                      )}
                    </FieldArray>
                    <dl className="grid grid-cols-3 gap-4 rounded-lg bg-muted p-4 text-sm">
                      {[
                        ['Price', recipe.price],
                        ['Ingredient cost', cost],
                        ['Profit per portion', recipe.price - cost],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd className="mt-0.5 text-base font-semibold">
                            <MoneyText value={value} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )
              }}
            </AppForm>
          )
        }}
      </AsyncContent>
    </FormDialog>
  )
}
