export type RealtimeEnvelope = {
  id: string
  detailType: string
  detail: Record<string, unknown>
}

export function rememberEvent(seen: Set<string>, id: string): boolean {
  if (seen.has(id)) return false
  seen.add(id)
  return true
}

export function parseRealtimeEnvelope(raw: unknown): RealtimeEnvelope | undefined {
  const value = typeof raw === 'string' ? parseJson(raw) : raw
  if (typeof value !== 'object' || value === null) return undefined
  if (!('id' in value) || typeof value.id !== 'string' || value.id.length === 0) return undefined
  if (!('detailType' in value) || typeof value.detailType !== 'string') return undefined
  const detail = 'detail' in value && typeof value.detail === 'object' && value.detail !== null && !Array.isArray(value.detail)
    ? recordOf(value.detail)
    : {}
  return { id: value.id, detailType: value.detailType, detail }
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw) as unknown
  } catch {
    return undefined
  }
}

function recordOf(value: object): Record<string, unknown> {
  const detail: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value)) detail[key] = item
  return detail
}
