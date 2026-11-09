import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchAnalytics, fetchAnalyticsInsights, readApiError } from '../api/donationApi'
import type { AnalyticsFacts, AnalyticsInsight } from '../types'

export type AnalyticsRangePreset = 'today' | '7d' | '30d' | 'custom'

export type AnalyticsRange = {
  from: string
  to: string
}

function startOfLocalDay(date: Date): Date {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

function endOfLocalDay(date: Date): Date {
  const value = new Date(date)
  value.setHours(23, 59, 59, 999)
  return value
}

export function rangeForPreset(preset: AnalyticsRangePreset, custom?: AnalyticsRange): AnalyticsRange {
  const now = new Date()
  if (preset === 'today') {
    return {
      from: startOfLocalDay(now).toISOString(),
      to: endOfLocalDay(now).toISOString(),
    }
  }
  if (preset === '7d') {
    const from = startOfLocalDay(now)
    from.setDate(from.getDate() - 6)
    return { from: from.toISOString(), to: endOfLocalDay(now).toISOString() }
  }
  if (preset === '30d') {
    const from = startOfLocalDay(now)
    from.setDate(from.getDate() - 29)
    return { from: from.toISOString(), to: endOfLocalDay(now).toISOString() }
  }
  return custom ?? {
    from: startOfLocalDay(now).toISOString(),
    to: endOfLocalDay(now).toISOString(),
  }
}

export function useAnalytics(active: boolean) {
  const [preset, setPreset] = useState<AnalyticsRangePreset>('today')
  const [customFrom, setCustomFrom] = useState(() => toDateInput(startOfLocalDay(new Date())))
  const [customTo, setCustomTo] = useState(() => toDateInput(endOfLocalDay(new Date())))
  const [range, setRange] = useState<AnalyticsRange>(() => rangeForPreset('today'))
  const [rangeError, setRangeError] = useState<string | null>(null)
  const [facts, setFacts] = useState<AnalyticsFacts | null>(null)
  const [insights, setInsights] = useState<AnalyticsInsight[]>([])
  const [insightsText, setInsightsText] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [insightsLoading, setInsightsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [insightsError, setInsightsError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const insightsGenerationRef = useRef(0)

  const applyRange = useCallback((next: AnalyticsRange) => {
    setRangeError(null)
    setRange(next)
  }, [])

  const applyPreset = useCallback((next: AnalyticsRangePreset) => {
    setPreset(next)
    if (next !== 'custom') {
      applyRange(rangeForPreset(next))
    }
  }, [applyRange])

  const applyCustom = useCallback(() => {
    if (!customFrom || !customTo) {
      setRangeError('Elige las dos fechas del rango.')
      return
    }
    if (customFrom > customTo) {
      setRangeError('La fecha desde no puede ser posterior a hasta.')
      return
    }
    const fromDate = new Date(`${customFrom}T00:00:00`)
    const toDate = new Date(`${customTo}T00:00:00`)
    if (Number.isNaN(fromDate.getTime()) || Number.isNaN(toDate.getTime())) {
      setRangeError('Las fechas del rango no son válidas.')
      return
    }
    const from = startOfLocalDay(fromDate).toISOString()
    const to = endOfLocalDay(toDate).toISOString()
    setPreset('custom')
    applyRange({ from, to })
  }, [applyRange, customFrom, customTo])

  const loadInsights = useCallback(async (from: string, to: string, generation: number) => {
    setInsightsLoading(true)
    setInsightsError(null)
    try {
      const reply = await fetchAnalyticsInsights(from, to)
      if (insightsGenerationRef.current !== generation) return
      if (!reply.available) {
        setInsightsError(reply.text)
        setInsights([])
        setInsightsText(null)
        return
      }
      setInsights(reply.insights)
      setInsightsText(reply.text)
    } catch (cause: unknown) {
      if (insightsGenerationRef.current === generation) {
        setInsightsError(readApiError(cause))
        setInsights([])
        setInsightsText(null)
      }
    } finally {
      if (insightsGenerationRef.current === generation) setInsightsLoading(false)
    }
  }, [])

  const retryFacts = useCallback(() => {
    setReloadToken((current) => current + 1)
  }, [])

  const retryInsights = useCallback(() => {
    if (!facts?.complete || !facts.totals || facts.totals.orders === 0) {
      setReloadToken((current) => current + 1)
      return
    }
    const generation = insightsGenerationRef.current + 1
    insightsGenerationRef.current = generation
    void loadInsights(range.from, range.to, generation)
  }, [facts, loadInsights, range.from, range.to])

  useEffect(() => {
    if (!active) return
    let cancelled = false
    const generation = insightsGenerationRef.current + 1
    insightsGenerationRef.current = generation
    setLoading(true)
    setError(null)
    setInsights([])
    setInsightsText(null)
    setInsightsError(null)
    void (async () => {
      try {
        const nextFacts = await fetchAnalytics(range.from, range.to)
        if (cancelled) return
        setFacts(nextFacts)
        if (!nextFacts.complete || !nextFacts.totals || nextFacts.totals.orders === 0) {
          setInsightsLoading(false)
          return
        }
        await loadInsights(range.from, range.to, generation)
      } catch (cause: unknown) {
        if (!cancelled) {
          setFacts(null)
          setError(readApiError(cause))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
      insightsGenerationRef.current += 1
    }
  }, [active, loadInsights, range.from, range.to, reloadToken])

  const updateCustomFrom = useCallback((value: string) => {
    setRangeError(null)
    setCustomFrom(value)
  }, [])

  const updateCustomTo = useCallback((value: string) => {
    setRangeError(null)
    setCustomTo(value)
  }, [])

  return {
    preset,
    customFrom,
    customTo,
    setCustomFrom: updateCustomFrom,
    setCustomTo: updateCustomTo,
    applyPreset,
    applyCustom,
    range,
    rangeError,
    facts,
    insights,
    insightsText,
    loading,
    insightsLoading,
    error,
    insightsError,
    retryFacts,
    retryInsights,
  }
}

function toDateInput(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
