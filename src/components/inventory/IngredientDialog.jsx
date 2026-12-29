import { toast } from 'sonner'
import { saveIngredient } from '@/api/ingredientsApi'
import { AppForm } from '@/components/common/AppForm'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField, NumberField } from '@/components/common/FormField'
import { SelectField } from '@/components/common/SelectField'
import { SwitchField } from '@/components/common/SwitchField'
import { fromStored, largeUnit, toStored, unitTypes } from '@/lib/units'
import { ingredientSchema } from '@/validation/stockSchemas'

export function IngredientDialog({ ingredient, onClose, onSaved }) {
  const initial = ingredient
    ? { ...ingredient, warningLevel: String(fromStored(ingredient.warningLevel, ingredient.unitType)) }
    : { name: '', unitType: 'WEIGHT', warningLevel: '', active: true }
  return (
    <FormDialog title={ingredient ? `Edit ${ingredient.name}` : 'Add ingredient'} onClose={onClose}>
      <AppForm
        initialValues={initial}
        schema={ingredientSchema}
        submitLabel="Save ingredient"
        onCancel={onClose}
        onSubmit={async ({ name, unitType, warningLevel, active }) => {
          await saveIngredient({ id: ingredient?.id, name, unitType, warningLevel: toStored(warningLevel, unitType), active })
          toast.success('Ingredient saved')
          onSaved()
        }}
      >
        {({ values }) => (
          <>
            <FormField name="name" label="Name" autoFocus />
            <SelectField
              name="unitType"
              label="Measured by"
              options={unitTypes}
              hint="Cannot change after the ingredient has been used."
            />
            <NumberField
              name="warningLevel"
              label="Warn me when stock falls to"
              unit={largeUnit(values.unitType)}
            />
            {ingredient && <SwitchField name="active" label="In use" />}
          </>
        )}
      </AppForm>
    </FormDialog>
  )
}
