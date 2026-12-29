import { UserPlus, Users } from 'lucide-react'
import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { searchCustomers } from '@/api/customersApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { DataTable } from '@/components/common/DataTable'
import { FormDialog } from '@/components/common/FormDialog'
import { PageHeader } from '@/components/common/PageHeader'
import { SearchBox } from '@/components/common/SearchBox'
import { EmptyState } from '@/components/common/States'
import { ActiveBadge } from '@/components/common/StatusBadge'
import { CustomerForm } from '@/components/customers/CustomerForm'
import { Page } from '@/components/layout/AppLayout'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { useDebounced } from '@/hooks/useDebounced'

export default function CustomersPage() {
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const settled = useDebounced(search)
  const customers = useApi(useCallback(() => searchCustomers(settled), [settled]))

  return (
    <Page>
      <PageHeader title="Customers">
        <Button onClick={() => setAdding(true)}>
          <UserPlus /> Add customer
        </Button>
      </PageHeader>
      <SearchBox value={search} onChange={setSearch} label="Search by name or phone" className="w-80" />
      <AsyncContent result={customers}>
        {(rows) => (
          <DataTable
            rows={rows}
            empty={
              <EmptyState
                icon={Users}
                title={settled ? 'No customers match' : 'No customers yet'}
                description={settled ? 'Try another name or phone number.' : 'Add regular customers to see their orders.'}
              />
            }
            columns={[
              {
                header: 'Name',
                cell: (c) => (
                  <Link className="font-medium underline-offset-4 hover:underline" to={`/customers/${c.id}`}>
                    {c.name}
                  </Link>
                ),
              },
              { header: 'Phone', className: 'tabular-nums', cell: (c) => c.phone },
              { header: 'Note', className: 'whitespace-normal', cell: (c) => c.note },
              { header: 'Status', cell: (c) => <ActiveBadge active={c.active} /> },
            ]}
          />
        )}
      </AsyncContent>
      {adding && (
        <FormDialog title="Add customer" onClose={() => setAdding(false)}>
          <CustomerForm
            onCancel={() => setAdding(false)}
            onSaved={() => {
              setAdding(false)
              customers.reload()
            }}
          />
        </FormDialog>
      )}
    </Page>
  )
}
