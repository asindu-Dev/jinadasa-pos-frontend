import { UserPlus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { createUser, listUsers, updateUser } from '@/api/usersApi'
import { AppForm } from '@/components/common/AppForm'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { FormDialog } from '@/components/common/FormDialog'
import { FormField } from '@/components/common/FormField'
import { PageHeader } from '@/components/common/PageHeader'
import { SelectField } from '@/components/common/SelectField'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { SwitchField } from '@/components/common/SwitchField'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { editUserSchema, newUserSchema } from '@/validation/userSchemas'
import { settingsTabs } from './settingsTabs'

const roles = [
  { value: 'CASHIER', label: 'Cashier' },
  { value: 'OWNER', label: 'Owner' },
]

export default function UsersPage() {
  const users = useApi(listUsers)
  const [editing, setEditing] = useState(null)

  async function save(values) {
    await (editing.id ? updateUser(editing.id, values) : createUser(values))
    toast.success('User saved')
    setEditing(null)
    users.reload()
  }

  return (
    <Page>
      <PageHeader title="Settings">
        <Button onClick={() => setEditing({ username: '', password: '', role: 'CASHIER' })}>
          <UserPlus /> Add user
        </Button>
      </PageHeader>
      <SectionTabs tabs={settingsTabs} />
      <AsyncContent result={users}>
        {(rows) => (
          <DataTable
            rows={rows}
            columns={[
              { header: 'Username', cell: (u) => <span className="font-medium">{u.username}</span> },
              { header: 'Role', cell: (u) => roles.find((r) => r.value === u.role).label },
              { header: 'Status', cell: (u) => <ActiveBadge active={u.active} /> },
              {
                header: <span className="sr-only">Actions</span>,
                className: 'text-right',
                cell: (u) => (
                  <Button variant="outline" size="sm" onClick={() => setEditing({ ...u, password: '' })}>
                    Edit
                  </Button>
                ),
              },
            ]}
          />
        )}
      </AsyncContent>
      {editing && (
        <FormDialog title={editing.id ? `Edit ${editing.username}` : 'Add user'} onClose={() => setEditing(null)}>
          <AppForm
            initialValues={editing}
            schema={editing.id ? editUserSchema : newUserSchema}
            submitLabel="Save user"
            onCancel={() => setEditing(null)}
            onSubmit={save}
          >
            {!editing.id && <FormField name="username" label="Username" autoComplete="off" />}
            <SelectField name="role" label="Role" options={roles} />
            <FormField
              name="password"
              type="password"
              autoComplete="new-password"
              label={editing.id ? 'New password' : 'Password'}
              hint={editing.id ? 'Leave empty to keep the current password.' : 'At least 8 characters.'}
            />
            {editing.id && <SwitchField name="active" label="Can sign in" />}
          </AppForm>
        </FormDialog>
      )}
    </Page>
  )
}
