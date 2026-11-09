import { useCallback, useEffect, useState } from 'react'
import { fetchOrderEvents, readApiError } from '../api/donationApi'
import { mergeOrderEvents, orderEventKey } from '../orders/foldOrders'
import { subscribeRealtime } from '../realtime/hub'
import { rememberEvent } from '../realtime/rememberEvent'
import { isOrderEventType, type OrderEvent } from '../types'

export function useOrderEvents(orderId: string | null) {
  const [events, setEvents] = useState<OrderEvent[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)

  if (orderId !== activeId) {
    setActiveId(orderId)
    setEvents([])
    setError(null)
    setLoading(orderId !== null)
  }

  const retry = useCallback(() => {
    if (!orderId) return
    setLoading(true)
    setError(null)
    setReloadToken((current) => current + 1)
  }, [orderId])

  useEffect(() => {
    if (!orderId) return
    let cancelled = false
    const seen = new Set<string>()
    void fetchOrderEvents(orderId).then((list) => {
      if (cancelled) return
      for (const event of list) seen.add(orderEventKey(event))
      setEvents((current) => mergeOrderEvents(current, list))
      setError(null)
    }).catch((cause: unknown) => {
      if (!cancelled) setError(readApiError(cause))
    }).finally(() => {
      if (!cancelled) setLoading(false)
    })

    const unsubscribe = subscribeRealtime((envelope) => {
      if (envelope.detail.orderId !== orderId) return
      if (!rememberEvent(seen, envelope.id)) return
      const event = readSocketEvent(orderId, envelope.detailType, envelope.detail)
      if (!event) return
      setEvents((current) => [...current, event])
      setError(null)
      setLoading(false)
    })

    return () => {
      cancelled = true
      unsubscribe()
    }
  }, [orderId, reloadToken])

  return { events, loading, error, retry }
}

function readSocketEvent(orderId: string, detailType: string, detail: Record<string, unknown>): OrderEvent | undefined {
  if (!detailType.startsWith('order.')) return undefined
  const type = detailType.slice('order.'.length)
  if (!isOrderEventType(type)) return undefined
  const at = typeof detail.at === 'string' ? detail.at : new Date().toISOString()
  return {
    orderId,
    at,
    type,
    data: {
      items: Array.isArray(detail.items)
        ? detail.items.flatMap((entry) => {
          if (typeof entry !== 'object' || entry === null) return []
          if (!('ingredient' in entry) || !('quantity' in entry)) return []
          if (typeof entry.ingredient !== 'string' || typeof entry.quantity !== 'number') return []
          return [{ ingredient: entry.ingredient, quantity: entry.quantity }]
        })
        : undefined,
      ingredient: typeof detail.ingredient === 'string' ? detail.ingredient : undefined,
      quantityBought: typeof detail.quantityBought === 'number' ? detail.quantityBought : undefined,
      error: typeof detail.error === 'string' ? detail.error : undefined,
    },
  }
}
