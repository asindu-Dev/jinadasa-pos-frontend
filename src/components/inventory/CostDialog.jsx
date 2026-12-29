import { toast } from 'sonner'
import { correctCost } from '@/api/ingredientsApi'
import { AppForm } from '@/components/common/AppForm'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField, NumberField } from '@/components/common/FormField'
import { factor, largeUnit } from '@/lib/units'
import { costSchema } from '@/validation/stockSchemas'

export function CostDialog({ ingredient, onClose, onSaved }) {
  const { id, name, unitType, averageCost } = ingredient
  return (
    <FormDialog
      title={`Correct the cost of ${name}`}
      description="Use this after a purchase was saved with the wrong price. Earlier orders do not change."
      onClose={onClose}
    >
      <AppForm
        initialValues={{ newCost: (averageCost * factor(unitType)).toFixed(2), reason: '' }}
        schema={costSchema}
        submitLabel="Save cost"
        onCancel={onClose}
        onSubmit={async ({ newCost, reason }) => {
          await correctCost(id, { newCost: Number((newCost / factor(unitType)).toFixed(6)), reason })
          toast.success('Cost corrected')
          onSaved()
        }}
      >
        <NumberField name="newCost" label={`Average cost per ${largeUnit(unitType)} (Rs.)`} />
        <FormField name="reason" label="Reason" />
      </AppForm>
    </FormDialog>
  )
}
