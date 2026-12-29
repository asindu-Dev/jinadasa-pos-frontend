import { AppForm } from '@/components/common/AppForm'
import { FormDialog } from '@/components/common/FormDialog'
import { NumberField } from '@/components/common/FormField'
import { SegmentedControl } from '@/components/common/SegmentedControl'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/format'
import { discountSchema } from '@/validation/orderSchemas'

const types = [
  { value: 'PERCENT', label: 'Percent (%)' },
  { value: 'AMOUNT', label: 'Rupees (Rs.)' },
]

export function DiscountDialog({ discount, subtotal, onClose, onSave }) {
  return (
    <FormDialog title="Discount" description={`Subtotal ${formatMoney(subtotal)}`} onClose={onClose}>
      <AppForm
        initialValues={{ type: discount?.type ?? 'PERCENT', value: discount ? String(discount.value) : '' }}
        schema={discountSchema}
        submitLabel="Apply discount"
        wideSubmit
        onSubmit={(values, helpers) => {
          if (values.type === 'AMOUNT' && values.value > subtotal) {
            helpers.setErrors({ value: 'Cannot be more than the subtotal' })
            return
          }
          onSave(values)
        }}
      >
        {({ values, setFieldValue }) => (
          <>
            <SegmentedControl label="Discount type" options={types} value={values.type} onChange={(v) => setFieldValue('type', v)} />
            <NumberField name="value" label="Discount" unit={values.type === 'PERCENT' ? '%' : 'Rs.'} autoFocus />
            {discount && (
              <Button type="button" variant="destructive" onClick={() => onSave(null)}>
                Remove discount
              </Button>
            )}
          </>
        )}
      </AppForm>
    </FormDialog>
  )
}
