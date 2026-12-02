import { useCallback, useEffect, useState } from 'react'
import { subscribe } from '../services/db.js'

/**
 * Load data from a mock service with loading / error states.
 * Re-runs when `deps` (primitives) change, and whenever the mock database changes
 * (e.g. after a booking). `loading` is true until the result for the current deps arrives;
 * the previous data stays visible underneath while it loads.
 */
export function useAsync(load, deps) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const key = JSON.stringify([...deps, version])

  useEffect(() => subscribe(reload), [reload])

  useEffect(() => {
    let cancelled = false
    load()
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((error) => !cancelled && setResult({ key, data: null, error }))
    return () => {
      cancelled = true
    }
    // `load` is recreated every render; `key` captures everything it depends on.
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return { data: result.data, error: result.error, loading: result.key !== key, reload }
}
