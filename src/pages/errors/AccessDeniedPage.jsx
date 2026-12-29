import { Lock } from 'lucide-react'
import { EmptyState } from '@/components/common/States'

export default function AccessDeniedPage() {
  return <EmptyState icon={Lock} title="Only the owner can open this page" description="Ask the owner if you need something from here." />
}
