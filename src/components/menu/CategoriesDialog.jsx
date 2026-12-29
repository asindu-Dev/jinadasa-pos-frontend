import { useState } from 'react'
import { toast } from 'sonner'
import { saveCategory } from '@/api/itemsApi'
import { AppForm } from '@/components/common/AppForm'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField } from '@/components/common/FormField'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { SwitchField } from '@/components/common/SwitchField'
import { Button } from '@/components/ui/button'
import { categorySchema } from '@/validation/menuSchemas'

const blank = { name: '', active: true }

export function CategoriesDialog({ categories, onChanged, onClose }) {
  const [editing, setEditing] = useState(null)
  if (editing) {
    return (
      <FormDialog title={editing.id ? 'Edit category' : 'Add category'} onClose={() => setEditing(null)}>
        <AppForm
          initialValues={editing}
          schema={categorySchema}
          submitLabel="Save category"
          onCancel={() => setEditing(null)}
          onSubmit={async (values) => {
            await saveCategory({ ...values, id: editing.id })
            toast.success('Category saved')
            setEditing(null)
            onChanged()
          }}
        >
          <FormField name="name" label="Name" autoFocus />
          <SwitchField name="active" label="Show on the order screen" />
        </AppForm>
      </FormDialog>
    )
  }
  return (
    <FormDialog title="Categories" description="Categories group items on the order screen." onClose={onClose}>
      <ul className="divide-y">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center gap-3 py-2">
            <span className="flex-1 font-medium">{c.name}</span>
            <ActiveBadge active={c.active} />
            <Button variant="outline" size="sm" onClick={() => setEditing(c)}>
              Edit
            </Button>
          </li>
        ))}
      </ul>
      <Button onClick={() => setEditing(blank)}>Add category</Button>
    </FormDialog>
  )
}
