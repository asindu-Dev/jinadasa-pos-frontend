import { Printer } from 'lucide-react'
import { useLocation } from 'react-router'
import { PageHeader } from '@/components/common/PageHeader'
import { Page } from '@/components/layout/AppLayout'
import { SectionTabs } from '@/components/layout/SectionTabs'
import { Button } from '@/components/ui/button'
import { reportTabs } from './reportTabs'

/** The frame shared by all reports: title, tabs and printing. The tabs keep the chosen period. */
export function ReportPage({ title, children }) {
  const { search } = useLocation()
  return (
    <Page>
      <PageHeader title={title}>
        <Button variant="outline" className="print:hidden" onClick={() => window.print()}>
          <Printer /> Print
        </Button>
      </PageHeader>
      <div className="print:hidden">
        <SectionTabs tabs={reportTabs.map((t) => ({ ...t, to: t.to + search }))} />
      </div>
      {children}
    </Page>
  )
}
