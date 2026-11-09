import type { OrderEventType, OrderStatus } from './types'

export type ThemeMode = 'light' | 'dark'

export type StatusInk = {
  ink: string
  surface: string
}

export type StatusVisual = {
  light: StatusInk
  dark: StatusInk
  labelWeight: number
}

export const STATUS_VISUAL: Record<OrderStatus, StatusVisual> = {
  queued: {
    light: { ink: '#5C6B7A', surface: '#E7ECF0' },
    dark: { ink: '#9BB0C2', surface: '#1C242B' },
    labelWeight: 400,
  },
  preparing: {
    light: { ink: '#C45C26', surface: '#F8E6D8' },
    dark: { ink: '#E8A06A', surface: '#2A211C' },
    labelWeight: 500,
  },
  delivered: {
    light: { ink: '#2F6B45', surface: '#E5F0E8' },
    dark: { ink: '#8FBF9A', surface: '#1A2620' },
    labelWeight: 400,
  },
  failed: {
    light: { ink: '#9B2C2C', surface: '#F8E4E4' },
    dark: { ink: '#E08A8A', surface: '#2A1C1C' },
    labelWeight: 500,
  },
}

export function statusInk(status: OrderStatus, mode: ThemeMode): StatusInk {
  return STATUS_VISUAL[status][mode]
}

/** Intermediate kitchen steps share the fogón ink. */
export function eventToStatus(type: OrderEventType): OrderStatus {
  if (type === 'queued') return 'queued'
  if (type === 'delivered') return 'delivered'
  if (type === 'failed') return 'failed'
  return 'preparing'
}
