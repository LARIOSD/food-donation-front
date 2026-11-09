import { useCallback, useState } from 'react'
import { fetchJourneyReport, readApiError } from '../api/donationApi'

export function useJourneyReport() {
  const [text, setText] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const reply = await fetchJourneyReport()
      if (!reply.available) {
        setText(null)
        setError(reply.text)
        return
      }
      setText(reply.text)
    } catch (cause: unknown) {
      setText(null)
      setError(readApiError(cause))
    } finally {
      setLoading(false)
    }
  }, [])

  const clear = useCallback(() => {
    setText(null)
    setError(null)
  }, [])

  return { text, loading, error, run, clear }
}
