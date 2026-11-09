import { useCallback, useRef, useState } from 'react'
import { fetchBatchPreview, readApiError } from '../api/donationApi'
import type { BatchPreview } from '../types'

export function useBatchPreview() {
  const [preview, setPreview] = useState<BatchPreview | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const requestCountRef = useRef<number | null>(null)

  const run = useCallback(async (count: number) => {
    requestCountRef.current = count
    setLoading(true)
    setError(null)
    try {
      const next = await fetchBatchPreview(count)
      if (requestCountRef.current !== count) return
      setPreview(next)
      if (!next.available && next.draws === 0) setError(next.text)
    } catch (cause: unknown) {
      if (requestCountRef.current !== count) return
      setPreview(null)
      setError(readApiError(cause))
    } finally {
      if (requestCountRef.current === count) setLoading(false)
    }
  }, [])

  const clear = useCallback(() => {
    requestCountRef.current = null
    setPreview(null)
    setError(null)
    setLoading(false)
  }, [])

  return { preview, loading, error, run, clear }
}
