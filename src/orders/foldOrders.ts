import type { Order, OrderEvent, OrderStatus } from '../types'

function isTerminal(status: OrderStatus): boolean {
  return status === 'delivered' || status === 'failed'
}

export function foldOrderStatus(current: OrderStatus | undefined, next: OrderStatus): OrderStatus {
  if (!current) return next
  if (isTerminal(current)) return current
  if (isTerminal(next)) return next
  if (current === 'preparing') return current
  return next
}

export function mergeOrder(local: Order | undefined, snapshot: Order): Order {
  if (!local) return snapshot
  const status = foldOrderStatus(local.status, snapshot.status)
  const keptLocal = status === local.status && status !== snapshot.status
  return {
    id: snapshot.id,
    recipeId: snapshot.recipeId || local.recipeId,
    createdAt: snapshot.createdAt ?? local.createdAt,
    status,
    error: keptLocal ? local.error : (snapshot.error ?? local.error),
  }
}

export function mergeOrderLists(local: readonly Order[], snapshot: readonly Order[]): Order[] {
  const localById = new Map(local.map((order) => [order.id, order]))
  const seen = new Set<string>()
  const merged: Order[] = []
  for (const item of snapshot) {
    seen.add(item.id)
    merged.push(mergeOrder(localById.get(item.id), item))
  }
  for (const item of local) {
    if (!seen.has(item.id)) merged.push(item)
  }
  return merged
}

export function orderEventKey(event: OrderEvent): string {
  if (event.type === 'purchased' && event.data?.ingredient) {
    return `${event.orderId}#purchased#${event.data.ingredient}`
  }
  return `${event.orderId}#${event.type}`
}

export function mergeOrderEvents(current: readonly OrderEvent[], fetched: readonly OrderEvent[]): OrderEvent[] {
  const keys = new Set(fetched.map(orderEventKey))
  const extras = current.filter((event) => !keys.has(orderEventKey(event)))
  return [...fetched, ...extras]
}
