import { ErrorState, LoadingState } from './States'

/** Shows loading and error states for a `useApi` result, then its data. */
export function AsyncContent({ result, rows, children }) {
  if (result.error) return <ErrorState error={result.error} onRetry={result.reload} />
  if (result.data === undefined) return <LoadingState rows={rows} />
  return children(result.data)
}
