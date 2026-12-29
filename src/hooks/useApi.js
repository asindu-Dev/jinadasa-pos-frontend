import { useCallback, useEffect, useState } from 'react'

/**
 * Loads data and gives loading and error states.
 * `load` must be stable: use an API function directly, or wrap it in useCallback.
 * While new data loads, the previous data stays available.
 */
export function useApi(load) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    let current = true
    load().then(
      (data) => current && setResult({ data, load, version }),
      (error) => current && setResult((old) => ({ data: old.data, error, load, version })),
    )
    return () => {
      current = false
    }
  }, [load, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const loading = result.load !== load || result.version !== version
  return { data: result.data, error: loading ? undefined : result.error, loading, reload }
}
