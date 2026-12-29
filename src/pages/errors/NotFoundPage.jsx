import { SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/States'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <EmptyState icon={SearchX} title="This page does not exist" description="The address may be wrong or out of date.">
      <Button asChild>
        <Link to="/">Go to the first page</Link>
      </Button>
    </EmptyState>
  )
}
