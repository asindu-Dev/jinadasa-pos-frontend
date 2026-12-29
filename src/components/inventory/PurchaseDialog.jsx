import { toast } from 'sonner'
import { createPurchase } from '@/api/ingredientsApi'
import { AppForm } from '@/components/common/AppForm'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField, NumberField } from '@/components/common/FormField'
import { SelectField } from '@/components/common/SelectField'
import { formatMoney, today } from '@/lib/format'
import { largeUnit, toStored } from '@/lib/units'
import { purchaseSchema } from '@/validation/stockSchemas'

export function PurchaseDialog({ ingredients, ingredientId = '', onClose, onSaved }) {
  const active = ingredients.filter((i) => i.active)
  const typeOf = (id) => active.find((i) => String(i.id) === String(id))?.unitType
  return (
    <FormDialog
      title="Add purchase"
      description="Purchases cannot be edited after saving, so check the amounts."
      onClose={onClose}
    >
      <AppForm
        initialValues={{
          ingredientId: String(ingredientId),
          quantity: '',
          totalPrice: '',
          purchaseDate: today(),
          supplier: '',
          note: '',
        }}
        schema={purchaseSchema}
        submitLabel="Save purchase"
        onCancel={onClose}
        onSubmit={async (values) => {
          await createPurchase({ ...values, quantity: toStored(values.quantity, typeOf(values.ingredientId)) })
          toast.success('Purchase saved and stock updated')
          onSaved()
        }}
      >
        {({ values }) => {
          const unit = largeUnit(typeOf(values.ingredientId))
          const unitPrice = Number(values.totalPrice) / Number(values.quantity)
          return (
            <>
              <SelectField
                name="ingredientId"
                label="Ingredient"
                placeholder="Choose an ingredient"
                options={active.map((i) => ({ value: i.id, label: i.name }))}
              />
              <div className="grid grid-cols-2 items-start gap-4">
                <NumberField name="quantity" label="Quantity" unit={unit} />
                <NumberField
                  name="totalPrice"
                  label="Total price paid (Rs.)"
                  hint={Number(values.quantity) > 0 && unitPrice > 0 ? `${formatMoney(unitPrice)} per ${unit}` : undefined}
                />
              </div>
              <div className="grid grid-cols-2 items-start gap-4">
                <FormField name="purchaseDate" label="Date" type="date" max={today()} />
                <FormField name="supplier" label="Supplier (optional)" />
              </div>
              <FormField name="note" label="Note (optional)" hint='For the first stock entry, write "Opening stock".' />
            </>
          )
        }}
      </AppForm>
    </FormDialog>
  )
}
