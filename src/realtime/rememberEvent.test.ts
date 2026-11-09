import { describe, expect, it } from 'vitest'
import { parseRealtimeEnvelope, rememberEvent } from './rememberEvent'

describe('rememberEvent', () => {
  it('ignora un evento con id repetido', () => {
    const seen = new Set<string>()
    const first = parseRealtimeEnvelope({
      id: 'ord_1#preparing',
      detailType: 'order.preparing',
      detail: { orderId: 'ord_1' },
    })
    const duplicate = parseRealtimeEnvelope(JSON.stringify({
      id: 'ord_1#preparing',
      detailType: 'order.preparing',
      detail: { orderId: 'ord_1' },
    }))
    expect(first?.id).toBe('ord_1#preparing')
    expect(duplicate?.id).toBe(first?.id)
    expect(rememberEvent(seen, first?.id ?? '')).toBe(true)
    expect(rememberEvent(seen, duplicate?.id ?? '')).toBe(false)
    expect(seen.size).toBe(1)
  })
})
