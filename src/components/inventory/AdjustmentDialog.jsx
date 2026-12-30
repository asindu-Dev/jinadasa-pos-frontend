import { toast } from 'sonner'
import { adjustStock } from '@/api/ingredientsApi'
import { AppForm } from '@/components/common/AppForm'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField, NumberField } from '@/components/common/FormField'
import { SelectField } from '@/components/common/SelectField'
import { formatQuantity, largeUnit, toStored } from '@/lib/units'
import { adjustmentSchema } from '@/validation/stockSchemas'

const types = [
  { value: 'WASTE', label: 'Waste: remove an amount' },
  { value: 'COUNT', label: 'Stock count: set the real amount' },
]

export function AdjustmentDialog({ ingredient, onClose, onSaved }) {
  const { id, name, unitType, quantity } = ingredient
  return (
    <FormDialog
      title={`Adjust ${name}`}
      description={`The system shows ${formatQuantity(quantity, unitType)} in stock.`}
      onClose={onClose}
    >
      <AppForm
        initialValues={{ type: 'WASTE', quantity: '', reason: '' }}
        schema={adjustmentSchema}
        submitLabel="Save adjustment"
        onCancel={onClose}
        onSubmit={async (values) => {
          await adjustStock({ ...values, ingredientId: id, quantity: toStored(values.quantity, unitType) })
          toast.success('Stock adjusted')
          onSaved()
        }}
      >
        {({ values }) => (
          <>
            <SelectField name="type" label="Type" options={types} />
            <NumberField
              name="quantity"
              label={values.type === 'WASTE' ? 'Amount wasted' : 'Amount really in the store'}
              unit={largeUnit(unitType)}
            />
            <FormField name="reason" label="Reason" />
          </>
        )}
      </AppForm>
    </FormDialog>
  )
}
