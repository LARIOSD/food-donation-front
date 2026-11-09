export type PendingIdempotency = {
  key: string
  count: number
}

export function parsePendingIdempotency(raw: string | null): PendingIdempotency | null {
  if (!raw) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null) return null
    if (!('key' in parsed) || !('count' in parsed)) return null
    if (typeof parsed.key !== 'string' || parsed.key.length === 0) return null
    if (typeof parsed.count !== 'number' || !Number.isInteger(parsed.count) || parsed.count < 1) return null
    return { key: parsed.key, count: parsed.count }
  } catch {
    return null
  }
}

export function serializePendingIdempotency(pending: PendingIdempotency): string {
  return JSON.stringify(pending)
}

/** Keep the key on transport failures and 5xx. Clear on success or definitive 4xx. */
export function shouldClearIdempotencyKey(status: number | undefined): boolean {
  if (status === undefined) return false
  if (status >= 500) return false
  return true
}

export function resolveIdempotencyKey(
  pending: PendingIdempotency | null,
  count: number,
  mint: () => string,
): PendingIdempotency {
  if (pending && pending.count === count) return pending
  return { key: mint(), count }
}

export type PurchaseLike = {
  ingredient: string
  quantity: number
  quantityBought: number
  at: string
}

export function purchaseKey(purchase: PurchaseLike): string {
  return `${purchase.ingredient}|${purchase.at}|${purchase.quantityBought}`
}

export function mergePurchases(current: PurchaseLike[], incoming: PurchaseLike[]): PurchaseLike[] {
  const known = new Set(current.map(purchaseKey))
  const next = [...current]
  for (const purchase of incoming) {
    const key = purchaseKey(purchase)
    if (known.has(key)) continue
    known.add(key)
    next.push(purchase)
  }
  return next
}
