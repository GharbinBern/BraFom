import { useCallback, useEffect, useRef, useState } from 'react'

// Loads data for a page. `load` must be stable (useCallback). `reload` fetches
// again without showing the loading state.
export function useLoad(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const latest = useRef(0)

  const run = useCallback(async () => {
    latest.current += 1
    const mine = latest.current
    try {
      const data = await load()
      if (mine === latest.current) setState({ data, error: null, loading: false })
    } catch (error) {
      if (mine === latest.current) setState((s) => ({ ...s, error, loading: false }))
    }
  }, [load])

  const retry = useCallback(() => {
    setState({ data: null, error: null, loading: true })
    return run()
  }, [run])

  useEffect(() => {
    retry()
    return () => { latest.current += 1 }
  }, [retry])

  return { ...state, reload: run, retry }
}

// True once something has been loading for a few seconds, which usually means
// the free server was asleep.
export function useSlow(active, delay = 3000) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!active) {
      setSlow(false)
      return undefined
    }
    const timer = setTimeout(() => setSlow(true), delay)
    return () => clearTimeout(timer)
  }, [active, delay])
  return slow
}
