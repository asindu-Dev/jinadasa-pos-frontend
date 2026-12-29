import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { isDate } from '@/lib/dates'
import { today } from '@/lib/format'

const PERIODS = ['daily', 'weekly', 'monthly']

/** The report period, kept in the address so it stays when changing tabs or going back. */
export function useReportPeriod() {
  const [params, setParams] = useSearchParams()
  const period = PERIODS.includes(params.get('period')) ? params.get('period') : 'daily'
  const date = isDate(params.get('date')) ? params.get('date') : today()
  const value = useMemo(() => ({ period, date }), [period, date])
  const change = useCallback(
    (values) => setParams({ period, date, ...values }, { replace: true }),
    [setParams, period, date],
  )
  return [value, change]
}
