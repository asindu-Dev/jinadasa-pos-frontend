import { toast } from 'sonner'
import { saveCustomer } from '@/api/customersApi'
import { AppForm } from '@/components/common/AppForm'
import { FormField } from '@/components/common/FormField'
import { SwitchField } from '@/components/common/SwitchField'
import { customerSchema } from '@/validation/orderSchemas'

export function CustomerForm({ customer, initialName = '', initialPhone = '', onCancel, onSaved }) {
  return (
    <AppForm
      initialValues={customer ? { ...customer, note: customer.note ?? '' } : { name: initialName, phone: initialPhone, note: '', active: true }}
      schema={customerSchema}
      submitLabel="Save customer"
      onCancel={onCancel}
      onSubmit={async (values) => {
        const saved = await saveCustomer({ ...values, id: customer?.id })
        toast.success('Customer saved')
        onSaved(saved)
      }}
    >
      <FormField name="name" label="Name" autoFocus />
      <FormField name="phone" label="Phone" type="tel" inputMode="tel" />
      <FormField name="note" label="Note (optional)" />
      {customer && <SwitchField name="active" label="Can be added to orders" />}
    </AppForm>
  )
}
