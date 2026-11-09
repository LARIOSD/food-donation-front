import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import {
  fetchInventory,
  fetchOrders,
  fetchPurchases,
  fetchRecipes,
  readApiError,
  sendOrders,
  websocketUrl,
} from '../api/donationApi'
import { mergeOrder, mergeOrderLists } from '../orders/foldOrders'
import {
  mergePurchases,
  parsePendingIdempotency,
  resolveIdempotencyKey,
  serializePendingIdempotency,
  shouldClearIdempotencyKey,
} from '../orders/idempotencyKey'
import { publishRealtime } from '../realtime/hub'
import { parseRealtimeEnvelope, rememberEvent } from '../realtime/rememberEvent'
import { isOrderStatus, type Order, type Purchase, type Recipe } from '../types'

const KEY_STORAGE = 'donation-order-idempotency'

export type CreateOrdersResult =
  | { ok: true; created: Order[] }
  | { ok: false; error: string }

export function useDonationDashboard() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [inventory, setInventory] = useState<Record<string, number>>({})
  const [purchases, setPurchases] = useState<Purchase[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const seenRef = useRef(new Set<string>())
  const refreshGenerationRef = useRef(0)
  const snapshotGenerationRef = useRef(0)
  const submittingRef = useRef(false)
  const inventoryAtRef = useRef<string | null>(null)
  const inventoryEpochRef = useRef(0)

  const applyEnvelope = useCallback((detailType: string, detail: Record<string, unknown>) => {
    if (detailType === 'inventory.changed') {
      const at = typeof detail.at === 'string' ? detail.at : null
      if (at && inventoryAtRef.current && at < inventoryAtRef.current) return
      if (at) inventoryAtRef.current = at
      inventoryEpochRef.current += 1
      setInventory(readNumberRecord(detail.inventory))
      return
    }
    if (detailType === 'purchase.recorded') {
      const purchase = readPurchaseDetail(detail)
      if (purchase) setPurchases((current: Purchase[]) => mergePurchases(current, [purchase]))
      return
    }
    if (!detailType.startsWith('order.')) return
    const orderId = typeof detail.orderId === 'string' ? detail.orderId : ''
    const statusName = detailType === 'order.allocated' || detailType === 'order.purchased'
      ? 'preparing'
      : detailType.slice('order.'.length)
    if (!orderId || !isOrderStatus(statusName)) return
    const recipeId = typeof detail.recipeId === 'string' ? detail.recipeId : ''
    const message = typeof detail.error === 'string' ? detail.error : undefined
    const createdAt = typeof detail.at === 'string' ? detail.at : undefined
    setOrders((current: Order[]) => {
      const existing = current.find((order) => order.id === orderId)
      if (!existing) {
        if (!recipeId) return current
        return [...current, { id: orderId, recipeId, status: statusName, error: message, createdAt }]
      }
      return current.map((order) => (
        order.id === orderId
          ? mergeOrder(order, {
            id: orderId,
            recipeId: recipeId || order.recipeId,
            status: statusName,
            error: message,
            createdAt: order.createdAt ?? createdAt,
          })
          : order
      ))
    })
  }, [])

  const loadSnapshot = useCallback(async () => {
    const generation = snapshotGenerationRef.current + 1
    snapshotGenerationRef.current = generation
    const inventoryEpoch = inventoryEpochRef.current
    const [ordersResult, inventoryResult, purchasesResult, recipesResult] = await Promise.all([
      fetchOrders().then((value) => ({ ok: true as const, value }), (cause: unknown) => ({ ok: false as const, cause })),
      fetchInventory().then((value) => ({ ok: true as const, value }), (cause: unknown) => ({ ok: false as const, cause })),
      fetchPurchases().then((value) => ({ ok: true as const, value }), (cause: unknown) => ({ ok: false as const, cause })),
      fetchRecipes().then((value) => ({ ok: true as const, value }), (cause: unknown) => ({ ok: false as const, cause })),
    ])
    if (snapshotGenerationRef.current !== generation) return
    if (ordersResult.ok) setOrders((current: Order[]) => mergeOrderLists(current, ordersResult.value))
    if (inventoryResult.ok && inventoryEpochRef.current === inventoryEpoch) {
      setInventory(inventoryResult.value)
    }
    if (purchasesResult.ok) setPurchases((current: Purchase[]) => mergePurchases(current, purchasesResult.value))
    if (recipesResult.ok) setRecipes(recipesResult.value)
    setError(snapshotErrorMessage([
      { ok: ordersResult.ok, cause: ordersResult.ok ? undefined : ordersResult.cause, label: 'pedidos' },
      { ok: inventoryResult.ok, cause: inventoryResult.ok ? undefined : inventoryResult.cause, label: 'despensa' },
      { ok: purchasesResult.ok, cause: purchasesResult.ok ? undefined : purchasesResult.cause, label: 'compras' },
      { ok: recipesResult.ok, cause: recipesResult.ok ? undefined : recipesResult.cause, label: 'carta' },
    ]))
  }, [])

  useEffect(() => {
    let cancelled = false
    const seen = seenRef.current
    void loadSnapshot().finally(() => {
      if (!cancelled) setLoading(false)
    })

    const refreshVisible = () => {
      if (cancelled) return
      if (document.visibilityState !== 'visible') return
      void loadSnapshot()
    }
    const onPageShow = () => {
      if (cancelled) return
      void loadSnapshot()
    }
    document.addEventListener('visibilitychange', refreshVisible)
    window.addEventListener('pageshow', onPageShow)

    const url = websocketUrl()
    if (!url) {
      return () => {
        cancelled = true
        document.removeEventListener('visibilitychange', refreshVisible)
        window.removeEventListener('pageshow', onPageShow)
      }
    }
    let socket: WebSocket | undefined
    let closed = false
    let attempt = 0
    let retry: number | undefined

    const connect = () => {
      if (closed) return
      socket = new WebSocket(url)
      socket.onmessage = (message) => {
        const envelope = parseRealtimeEnvelope(message.data)
        if (!envelope || !rememberEvent(seen, envelope.id)) return
        applyEnvelope(envelope.detailType, envelope.detail)
        publishRealtime(envelope)
      }
      socket.onopen = () => {
        void loadSnapshot()
        attempt = 0
      }
      socket.onclose = () => {
        if (closed) return
        attempt += 1
        const delay = Math.min(30000, 1000 * (2 ** Math.min(attempt, 5)))
        retry = window.setTimeout(connect, delay)
      }
    }
    connect()

    return () => {
      cancelled = true
      closed = true
      document.removeEventListener('visibilitychange', refreshVisible)
      window.removeEventListener('pageshow', onPageShow)
      if (retry !== undefined) window.clearTimeout(retry)
      socket?.close()
    }
  }, [applyEnvelope, loadSnapshot])

  const reload = useCallback(async () => {
    const generation = refreshGenerationRef.current + 1
    refreshGenerationRef.current = generation
    setRefreshing(true)
    try {
      await loadSnapshot()
    } catch (cause: unknown) {
      setError(readApiError(cause))
    } finally {
      setLoading(false)
      if (refreshGenerationRef.current === generation) setRefreshing(false)
    }
  }, [loadSnapshot])

  const addOrders = useCallback((created: Order[]) => {
    if (created.length === 0) return
    setOrders((current: Order[]) => {
      const known = new Set(current.map((order) => order.id))
      return [...current, ...created.filter((order) => !known.has(order.id))]
    })
  }, [])

  const createOrders = useCallback(async (count: number): Promise<CreateOrdersResult> => {
    if (submittingRef.current) return { ok: false, error: 'Ya hay un pedido en camino.' }
    submittingRef.current = true
    setSubmitting(true)
    const pending = resolveIdempotencyKey(readPending(), count, () => crypto.randomUUID())
    writePending(pending)
    try {
      const created = await sendOrders(count, pending.key)
      writePending(null)
      addOrders(created)
      return { ok: true, created }
    } catch (cause: unknown) {
      const status = axios.isAxiosError(cause) ? cause.response?.status : undefined
      if (shouldClearIdempotencyKey(status)) writePending(null)
      return { ok: false, error: readApiError(cause) }
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }, [addOrders])

  return {
    recipes,
    orders,
    inventory,
    purchases,
    loading,
    refreshing,
    error,
    submitting,
    reload,
    createOrders,
    addOrders,
  }
}

function readPending() {
  try {
    return parsePendingIdempotency(sessionStorage.getItem(KEY_STORAGE))
  } catch {
    return null
  }
}

function writePending(pending: { key: string; count: number } | null): void {
  try {
    if (pending) sessionStorage.setItem(KEY_STORAGE, serializePendingIdempotency(pending))
    else sessionStorage.removeItem(KEY_STORAGE)
  } catch {
    return undefined
  }
}

type SnapshotSourceResult = {
  ok: boolean
  cause?: unknown
  label: string
}

function snapshotErrorMessage(results: SnapshotSourceResult[]): string | null {
  const failures = results.filter((result) => !result.ok)
  if (failures.length === 0) return null
  if (failures.length === results.length) {
    return readApiError(failures[0]?.cause)
  }
  return `No se actualizó: ${failures.map((result) => result.label).join(', ')}.`
}

function readNumberRecord(value: unknown): Record<string, number> {
  if (typeof value !== 'object' || value === null) return {}
  const inventory: Record<string, number> = {}
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === 'number') inventory[key] = item
  }
  return inventory
}

function readPurchaseDetail(detail: Record<string, unknown>): Purchase | undefined {
  if (typeof detail.ingredient !== 'string' || typeof detail.quantityBought !== 'number' || typeof detail.at !== 'string') {
    return undefined
  }
  const quantity = typeof detail.quantity === 'number' ? detail.quantity : detail.quantityBought
  return { ingredient: detail.ingredient, quantity, quantityBought: detail.quantityBought, at: detail.at }
}
