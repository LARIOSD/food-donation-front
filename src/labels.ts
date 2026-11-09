import type { OrderEventType, OrderStatus } from './types'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  queued: 'En cola',
  preparing: 'En el fogón',
  delivered: 'Servidos',
  failed: 'No se pudo',
}

export const ORDER_EVENT_LABEL: Record<OrderEventType, string> = {
  queued: ORDER_STATUS_LABEL.queued,
  preparing: ORDER_STATUS_LABEL.preparing,
  allocated: 'Insumos asignados',
  purchased: 'Compras realizadas',
  delivered: ORDER_STATUS_LABEL.delivered,
  failed: ORDER_STATUS_LABEL.failed,
}

export const VIEW_PROCESS = 'Ver proceso'
export const PANTRY_LABEL = 'Despensa'
export const PREPARATION_FAILURE = 'Fallo en preparación'
export const FRIENDLY_ERROR = 'Ups, algo ha salido mal. Intenta de nuevo.'
export const FRIENDLY_TIMEOUT = 'Ups, la petición tardó demasiado. Intenta de nuevo.'
export const ASSISTANT_UNAVAILABLE = 'El asistente no está disponible'
