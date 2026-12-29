import { UserPlus, UserRound } from 'lucide-react'
import { useCallback, useState } from 'react'
import { searchCustomers } from '@/api/customersApi'
import { AsyncContent } from '@/components/common/AsyncContent'
import { FormDialog } from '@/components/common/FormDialog'
import { SearchBox } from '@/components/common/SearchBox'
import { EmptyState } from '@/components/common/States'
import { Button } from '@/components/ui/button'
import { useApi } from '@/hooks/useApi'
import { useDebounced } from '@/hooks/useDebounced'
import { CustomerForm } from './CustomerForm'

/** Finds or adds a customer without leaving the order. */
export function CustomerPicker({ onClose, onPick }) {
  const [search, setSearch] = useState('')
  const [adding, setAdding] = useState(false)
  const settled = useDebounced(search)
  const customers = useApi(useCallback(() => searchCustomers(settled), [settled]))
  const typedPhone = /\d/.test(search)

  if (adding) {
    return (
      <FormDialog title="Add customer" onClose={onClose}>
        <CustomerForm
          initialName={typedPhone ? '' : search}
          initialPhone={typedPhone ? search : ''}
          onCancel={() => setAdding(false)}
          onSaved={onPick}
        />
      </FormDialog>
    )
  }
  return (
    <FormDialog title="Choose a customer" onClose={onClose}>
      <SearchBox value={search} onChange={setSearch} label="Search by name or phone" />
      <div className="max-h-80 min-h-40 overflow-y-auto">
        <AsyncContent result={customers} rows={3}>
          {(rows) => {
            const active = rows.filter((c) => c.active)
            if (!active.length) return <EmptyState icon={UserRound} title="No customer found" />
            return (
              <ul className="divide-y">
                {active.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => onPick(c)}
                      className="flex min-h-13 w-full items-center justify-between gap-3 rounded-md px-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      <span className="font-medium">{c.name}</span>
                      <span className="text-muted-foreground tabular-nums">{c.phone}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )
          }}
        </AsyncContent>
      </div>
      <Button variant="outline" size="lg" onClick={() => setAdding(true)}>
        <UserPlus /> Add new customer
      </Button>
    </FormDialog>
  )
}
