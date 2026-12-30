import { useEffect, useState } from 'react'

/** The value, once it has stopped changing for a moment. Avoids a request for every key press. */
export function useDebounced(value, delay = 250) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return settled
}
