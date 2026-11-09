import { describe, expect, it } from 'vitest'
import {
  mergePurchases,
  parsePendingIdempotency,
  resolveIdempotencyKey,
  serializePendingIdempotency,
  shouldClearIdempotencyKey,
} from './idempotencyKey'

describe('idempotencyKey', () => {
  it('reutiliza la llave solo con el mismo count', () => {
    const pending = { key: 'k1', count: 2 }
    expect(resolveIdempotencyKey(pending, 2, () => 'new')).toEqual(pending)
    expect(resolveIdempotencyKey(pending, 3, () => 'new')).toEqual({ key: 'new', count: 3 })
    expect(resolveIdempotencyKey(null, 1, () => 'minted')).toEqual({ key: 'minted', count: 1 })
  })

  it('conserva la llave sin respuesta o ante 5xx', () => {
    expect(shouldClearIdempotencyKey(undefined)).toBe(false)
    expect(shouldClearIdempotencyKey(502)).toBe(false)
    expect(shouldClearIdempotencyKey(504)).toBe(false)
    expect(shouldClearIdempotencyKey(400)).toBe(true)
    expect(shouldClearIdempotencyKey(422)).toBe(true)
    expect(shouldClearIdempotencyKey(409)).toBe(true)
  })

  it('serializa y parsea el pendiente', () => {
    const raw = serializePendingIdempotency({ key: 'abc', count: 4 })
    expect(parsePendingIdempotency(raw)).toEqual({ key: 'abc', count: 4 })
    expect(parsePendingIdempotency('abc')).toBeNull()
  })

  it('mezcla compras sin duplicar', () => {
    const current = [{ ingredient: 'tomato', quantity: 1, at: 'a', quantityBought: 1 }]
    const incoming = [
      { ingredient: 'tomato', quantity: 1, at: 'a', quantityBought: 1 },
      { ingredient: 'chicken', quantity: 2, at: 'b', quantityBought: 2 },
    ]
    expect(mergePurchases(current, incoming)).toEqual([
      { ingredient: 'tomato', quantity: 1, at: 'a', quantityBought: 1 },
      { ingredient: 'chicken', quantity: 2, at: 'b', quantityBought: 2 },
    ])
  })
})
