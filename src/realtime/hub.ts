import type { RealtimeEnvelope } from './rememberEvent'

type Listener = (envelope: RealtimeEnvelope) => void

const listeners = new Set<Listener>()

export function subscribeRealtime(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function publishRealtime(envelope: RealtimeEnvelope): void {
  for (const listener of listeners) listener(envelope)
}
