import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { confirmAssistantOrders, readApiError, sendAssistantChat } from '../api/donationApi'
import {
  parsePendingIdempotency,
  resolveIdempotencyKey,
  serializePendingIdempotency,
  shouldClearIdempotencyKey,
} from '../orders/idempotencyKey'
import type { AssistantReply, ChatMessage, Order } from '../types'

const STORAGE_KEY = 'donation-assistant-chat'
const CONFIRM_KEY_STORAGE = 'donation-assistant-confirm-idempotency'
const MAX_MESSAGES = 40

function readStored(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((entry) => {
      if (typeof entry !== 'object' || entry === null) return []
      if (!('role' in entry) || !('text' in entry)) return []
      if ((entry.role !== 'user' && entry.role !== 'model') || typeof entry.text !== 'string') return []
      return [{ role: entry.role, text: entry.text }]
    }).slice(-MAX_MESSAGES)
  } catch {
    return []
  }
}

function writeStored(messages: ChatMessage[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)))
}

export function useAssistantChat(onOrdersCreated: (orders: Order[]) => void) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [pendingAction, setPendingAction] = useState<{ count: number } | null>(null)
  const [sending, setSending] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [available, setAvailable] = useState(true)
  const confirmingRef = useRef(false)
  const sendingRef = useRef(false)

  useEffect(() => {
    setMessages(readStored())
  }, [])

  const persist = useCallback((next: ChatMessage[]) => {
    const trimmed = next.slice(-MAX_MESSAGES)
    setMessages(trimmed)
    try {
      writeStored(trimmed)
    } catch {
      setError('No se pudo guardar el chat en este navegador.')
    }
  }, [])

  const applyReply = useCallback((reply: AssistantReply, history: ChatMessage[]) => {
    setAvailable(reply.available)
    if (!reply.available) {
      setError(reply.text)
      setPendingAction(null)
      return
    }
    setError(null)
    const withModel = [...history, { role: 'model' as const, text: reply.text }]
    persist(withModel)
    setPendingAction(reply.pendingAction ?? null)
  }, [persist])

  const send = useCallback(async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || sendingRef.current) return
    sendingRef.current = true
    setSending(true)
    setError(null)
    const history = [...messages, { role: 'user' as const, text: trimmed }]
    persist(history)
    try {
      const reply = await sendAssistantChat(history)
      applyReply(reply, history)
    } catch (cause: unknown) {
      setError(readApiError(cause))
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }, [applyReply, messages, persist])

  const confirm = useCallback(async () => {
    if (!pendingAction || confirmingRef.current) return
    confirmingRef.current = true
    setConfirming(true)
    setError(null)
    const pending = resolveIdempotencyKey(readConfirmPending(), pendingAction.count, () => crypto.randomUUID())
    writeConfirmPending(pending)
    try {
      const reply = await confirmAssistantOrders(pendingAction.count, pending.key)
      setAvailable(reply.available)
      if (!reply.available) {
        setError(reply.text)
        return
      }
      writeConfirmPending(null)
      const created = reply.created ?? []
      const withModel = [...messages, { role: 'model' as const, text: reply.text }]
      persist(withModel)
      setPendingAction(null)
      if (created.length > 0) onOrdersCreated(created)
    } catch (cause: unknown) {
      const status = axios.isAxiosError(cause) ? cause.response?.status : undefined
      if (shouldClearIdempotencyKey(status)) writeConfirmPending(null)
      setError(readApiError(cause))
    } finally {
      confirmingRef.current = false
      setConfirming(false)
    }
  }, [messages, onOrdersCreated, pendingAction, persist])

  const clear = useCallback(() => {
    persist([])
    setPendingAction(null)
    setError(null)
    setAvailable(true)
    writeConfirmPending(null)
  }, [persist])

  return {
    messages,
    pendingAction,
    sending,
    confirming,
    error,
    available,
    send,
    confirm,
    clear,
  }
}

function readConfirmPending() {
  try {
    return parsePendingIdempotency(sessionStorage.getItem(CONFIRM_KEY_STORAGE))
  } catch {
    return null
  }
}

function writeConfirmPending(pending: { key: string; count: number } | null): void {
  try {
    if (pending) sessionStorage.setItem(CONFIRM_KEY_STORAGE, serializePendingIdempotency(pending))
    else sessionStorage.removeItem(CONFIRM_KEY_STORAGE)
  } catch {
    return undefined
  }
}
