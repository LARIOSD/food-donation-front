export const ANALYTICS_METRIC_LABEL: Record<string, string> = {
  orders: 'Pedidos',
  delivered: 'Servidos',
  failed: 'No se pudo',
  pending: 'Pendientes',
  purchaseCount: 'Compras',
  quantityBought: 'Unidades compradas',
  avgCycleMs: 'Tiempo medio',
}

export function formatCycle(ms: number | null): string {
  if (ms === null) return '—'
  if (ms < 10_000) return `${(ms / 1000).toFixed(1)} s`
  return `${(ms / 60_000).toFixed(1)} min`
}

export function formatSigned(value: number): string {
  if (value > 0) return `+${value}`
  return String(value)
}

export function formatPercent(value: number | null): string {
  if (value === null) return '—'
  const rounded = Math.round(value * 10) / 10
  return `${rounded > 0 ? '+' : ''}${rounded}%`
}

export function formatPeriod(iso: string, granularity: 'hour' | 'day'): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  if (granularity === 'hour') {
    return date.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}
