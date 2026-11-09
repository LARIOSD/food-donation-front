import { describe, expect, it } from 'vitest'
import {
  foldOrderStatus,
  mergeOrderEvents,
  mergeOrderLists,
  mergeOrder,
} from './foldOrders'
import type { Order, OrderEvent } from '../types'

function order(partial: Partial<Order> & Pick<Order, 'id' | 'status'>): Order {
  return {
    recipeId: partial.recipeId ?? 'r1',
    createdAt: partial.createdAt,
    error: partial.error,
    id: partial.id,
    status: partial.status,
  }
}

describe('foldOrderStatus', () => {
  it('deja delivered cuando llega preparing después', () => {
    expect(foldOrderStatus('delivered', 'preparing')).toBe('delivered')
  })

  it('acepta delivered sobre queued', () => {
    expect(foldOrderStatus('queued', 'delivered')).toBe('delivered')
  })

  it('acepta delivered sobre preparing', () => {
    expect(foldOrderStatus('preparing', 'delivered')).toBe('delivered')
  })

  it('no cambia el primer terminal', () => {
    expect(foldOrderStatus('delivered', 'failed')).toBe('delivered')
    expect(foldOrderStatus('failed', 'delivered')).toBe('failed')
  })

  it('pasa de queued a preparing', () => {
    expect(foldOrderStatus('queued', 'preparing')).toBe('preparing')
  })

  it('no baja de preparing a queued', () => {
    expect(foldOrderStatus('preparing', 'queued')).toBe('preparing')
  })
})

describe('mergeOrderLists', () => {
  it('no revive un plato servido con un GET en preparing', () => {
    const local = [order({ id: 'ord_1', status: 'delivered', createdAt: '2026-01-01T00:00:00.000Z' })]
    const snapshot = [order({ id: 'ord_1', status: 'preparing', createdAt: '2026-01-01T00:00:00.000Z' })]
    expect(mergeOrderLists(local, snapshot)).toEqual([
      order({ id: 'ord_1', status: 'delivered', createdAt: '2026-01-01T00:00:00.000Z' }),
    ])
  })

  it('conserva una orden del POST ausente en el GET', () => {
    const local = [order({ id: 'ord_local', status: 'queued', createdAt: '2026-01-01T00:00:01.000Z' })]
    const snapshot = [order({ id: 'ord_1', status: 'preparing', createdAt: '2026-01-01T00:00:00.000Z' })]
    expect(mergeOrderLists(local, snapshot)).toEqual([
      order({ id: 'ord_1', status: 'preparing', createdAt: '2026-01-01T00:00:00.000Z' }),
      order({ id: 'ord_local', status: 'queued', createdAt: '2026-01-01T00:00:01.000Z' }),
    ])
  })

  it('toma createdAt del servidor', () => {
    const local = [order({ id: 'ord_1', status: 'queued' })]
    const snapshot = [order({ id: 'ord_1', status: 'queued', createdAt: '2026-01-01T00:00:00.000Z', recipeId: 'r2' })]
    expect(mergeOrder(local[0], snapshot[0])).toEqual(
      order({ id: 'ord_1', status: 'queued', createdAt: '2026-01-01T00:00:00.000Z', recipeId: 'r2' }),
    )
  })
})

describe('mergeOrderEvents', () => {
  it('conserva el delivered del socket si el fetch aún no lo trae', () => {
    const current: OrderEvent[] = [
      { orderId: 'ord_1', at: 't1', type: 'preparing' },
      { orderId: 'ord_1', at: 't2', type: 'delivered' },
    ]
    const fetched: OrderEvent[] = [
      { orderId: 'ord_1', at: 't0', type: 'queued' },
      { orderId: 'ord_1', at: 't1', type: 'preparing' },
    ]
    expect(mergeOrderEvents(current, fetched)).toEqual([
      { orderId: 'ord_1', at: 't0', type: 'queued' },
      { orderId: 'ord_1', at: 't1', type: 'preparing' },
      { orderId: 'ord_1', at: 't2', type: 'delivered' },
    ])
  })
})
