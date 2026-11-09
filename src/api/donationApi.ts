import axios from 'axios'
import { ASSISTANT_UNAVAILABLE, FRIENDLY_ERROR, FRIENDLY_TIMEOUT } from '../labels'
import { isValidOrderCount } from '../orders/maxOrderCount'
import {
  isOrderEventType,
  isOrderStatus,
  type AnalyticsComparison,
  type AnalyticsFacts,
  type AnalyticsInsight,
  type AnalyticsInsightsReply,
  type AssistantReply,
  type BatchPreview,
  type ChatMessage,
  type JourneyReport,
  type Order,
  type OrderEvent,
  type PreviewRecipe,
  type Purchase,
  type Recipe,
} from '../types'

const REQUEST_TIMEOUT_MS = 45_000
const INSIGHTS_TIMEOUT_MS = 90_000

function trimBase(url: string): string {
  return url.replace(/\/$/, '')
}

const kitchenBase = trimBase(import.meta.env.VITE_KITCHEN_URL || 'http://localhost:3002')
const pantryBase = trimBase(import.meta.env.VITE_PANTRY_URL || 'http://localhost:3001')
const assistantBase = trimBase(import.meta.env.VITE_ASSISTANT_URL || kitchenBase)

axios.defaults.timeout = REQUEST_TIMEOUT_MS

const insightsClient = {
  timeout: INSIGHTS_TIMEOUT_MS,
  validateStatus: (status: number) => (
    (status >= 200 && status < 300)
    || status === 502
    || status === 503
    || status === 504
  ),
}

export function websocketUrl(): string | undefined {
  const url = import.meta.env.VITE_WS_URL
  return typeof url === 'string' && url.length > 0 ? url : undefined
}

export async function fetchRecipes(): Promise<Recipe[]> {
  const response = await axios.get(`${kitchenBase}/recipes`)
  return readRecipes(response.data)
}

export async function fetchOrders(): Promise<Order[]> {
  const response = await axios.get(`${kitchenBase}/orders`)
  return readOrders(response.data)
}

export async function fetchInventory(): Promise<Record<string, number>> {
  const response = await axios.get(`${pantryBase}/inventory`)
  return readInventory(response.data)
}

export async function fetchPurchases(): Promise<Purchase[]> {
  const response = await axios.get(`${pantryBase}/purchases`)
  return readPurchases(response.data)
}

export async function sendOrders(count: number, idempotencyKey: string): Promise<Order[]> {
  if (!isValidOrderCount(count)) throw new Error(FRIENDLY_ERROR)
  const response = await axios.post(`${kitchenBase}/orders`, { count }, {
    headers: { 'Idempotency-Key': idempotencyKey },
  })
  return readOrders({ orders: readCreated(response.data) })
}

const assistantClient = {
  validateStatus: (status: number) => (status >= 200 && status < 300) || status === 503,
}

export async function sendAssistantChat(messages: ChatMessage[]): Promise<AssistantReply> {
  const response = await axios.post(`${assistantBase}/assistant`, { messages }, assistantClient)
  return readAssistantReply(response.data)
}

export async function confirmAssistantOrders(count: number, idempotencyKey: string): Promise<AssistantReply> {
  if (!isValidOrderCount(count)) throw new Error(FRIENDLY_ERROR)
  const response = await axios.post(`${assistantBase}/assistant`, { confirm: { count } }, {
    headers: { 'Idempotency-Key': idempotencyKey },
    ...assistantClient,
  })
  return readAssistantReply(response.data)
}

export async function fetchBatchPreview(count: number): Promise<BatchPreview> {
  if (!isValidOrderCount(count)) return emptyPreview(count, FRIENDLY_ERROR)
  const response = await axios.post(`${assistantBase}/assistant`, { preview: { count } }, assistantClient)
  return readBatchPreview(response.data, count)
}

export async function fetchJourneyReport(): Promise<JourneyReport> {
  const response = await axios.post(`${assistantBase}/assistant`, { report: true }, assistantClient)
  return readJourneyReport(response.data)
}

export async function fetchOrderEvents(orderId: string): Promise<OrderEvent[]> {
  const response = await axios.get(`${kitchenBase}/orders/${orderId}/events`)
  return readEvents(response.data)
}

export async function fetchAnalytics(from: string, to: string): Promise<AnalyticsFacts> {
  const response = await axios.get(`${kitchenBase}/analytics`, { params: { from, to } })
  return readAnalyticsFacts(response.data)
}

export async function fetchAnalyticsInsights(from: string, to: string): Promise<AnalyticsInsightsReply> {
  try {
    const response = await axios.post(
      `${assistantBase}/assistant`,
      { analyticsInsights: { from, to } },
      insightsClient,
    )
    if (response.status >= 500) return unavailableInsights()
    return readAnalyticsInsights(response.data)
  } catch {
    return unavailableInsights()
  }
}

export function readApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data: unknown = error.response?.data
    if (typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string') {
      return data.error
    }
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') return FRIENDLY_TIMEOUT
    return FRIENDLY_ERROR
  }
  return FRIENDLY_ERROR
}

function readRecipes(data: unknown): Recipe[] {
  if (!isRecord(data) || !Array.isArray(data.recipes)) return []
  return data.recipes.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.name !== 'string' || !Array.isArray(entry.items)) {
      return []
    }
    const items = entry.items.flatMap((item) => {
      if (!isRecord(item) || typeof item.ingredient !== 'string' || typeof item.quantity !== 'number') return []
      return [{ ingredient: item.ingredient, quantity: item.quantity }]
    })
    return [{ id: entry.id, name: entry.name, items }]
  })
}

function readOrders(data: unknown): Order[] {
  if (!isRecord(data) || !Array.isArray(data.orders)) {
    throw new Error('Respuesta de pedidos inválida')
  }
  return data.orders.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.recipeId !== 'string' || !isOrderStatus(entry.status)) {
      return []
    }
    const error = typeof entry.error === 'string' ? entry.error : undefined
    const createdAt = typeof entry.createdAt === 'string' ? entry.createdAt : undefined
    return [{ id: entry.id, recipeId: entry.recipeId, status: entry.status, error, createdAt }]
  })
}

function readInventory(data: unknown): Record<string, number> {
  if (!isRecord(data) || !isRecord(data.inventory)) {
    throw new Error('Respuesta de inventario inválida')
  }
  const inventory: Record<string, number> = {}
  for (const [key, value] of Object.entries(data.inventory)) {
    if (typeof value === 'number') inventory[key] = value
  }
  return inventory
}

function readPurchases(data: unknown): Purchase[] {
  if (!isRecord(data) || !Array.isArray(data.purchases)) return []
  return data.purchases.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.ingredient !== 'string' || typeof entry.quantityBought !== 'number' || typeof entry.at !== 'string') {
      return []
    }
    const quantity = typeof entry.quantity === 'number' ? entry.quantity : entry.quantityBought
    return [{ ingredient: entry.ingredient, quantity, quantityBought: entry.quantityBought, at: entry.at }]
  })
}

function readEvents(data: unknown): OrderEvent[] {
  if (!isRecord(data) || !Array.isArray(data.events)) return []
  return data.events.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.orderId !== 'string' || typeof entry.at !== 'string' || !isOrderEventType(entry.type)) {
      return []
    }
    return [{ orderId: entry.orderId, at: entry.at, type: entry.type, data: readEventData(entry.data) }]
  })
}

function readEventData(value: unknown): OrderEvent['data'] {
  if (!isRecord(value)) return undefined
  const items = Array.isArray(value.items)
    ? value.items.flatMap((entry) => {
      if (!isRecord(entry) || typeof entry.ingredient !== 'string' || typeof entry.quantity !== 'number') return []
      return [{ ingredient: entry.ingredient, quantity: entry.quantity }]
    })
    : undefined
  return {
    items: items && items.length > 0 ? items : undefined,
    ingredient: typeof value.ingredient === 'string' ? value.ingredient : undefined,
    quantityBought: typeof value.quantityBought === 'number' ? value.quantityBought : undefined,
    error: typeof value.error === 'string' ? value.error : undefined,
    reason: typeof value.reason === 'string' ? value.reason : undefined,
  }
}

function readAssistantReply(data: unknown): AssistantReply {
  if (!isRecord(data) || typeof data.available !== 'boolean' || typeof data.text !== 'string') {
    return { available: false, text: 'El asistente no está disponible' }
  }
  const pendingCount = isRecord(data.pendingAction) && typeof data.pendingAction.count === 'number'
    ? data.pendingAction.count
    : undefined
  const pending = pendingCount !== undefined && isValidOrderCount(pendingCount)
    ? { count: pendingCount }
    : undefined
  const created = readOrders({ orders: readCreated(data) })
  return { available: data.available, text: data.text, pendingAction: pending, created }
}

function readBatchPreview(data: unknown, fallbackCount: number): BatchPreview {
  if (!isRecord(data) || typeof data.text !== 'string') {
    return emptyPreview(fallbackCount, 'No se pudo prever el lote')
  }
  const available = typeof data.available === 'boolean' ? data.available : true
  const count = typeof data.count === 'number' ? data.count : fallbackCount
  const draws = typeof data.draws === 'number' ? data.draws : 0
  const coveredDraws = typeof data.coveredDraws === 'number' ? data.coveredDraws : 0
  const saferCount = typeof data.saferCount === 'number' ? data.saferCount : 0
  const bottleneck = isRecord(data.bottleneck)
    && typeof data.bottleneck.ingredient === 'string'
    && typeof data.bottleneck.drawsOver === 'number'
    ? { ingredient: data.bottleneck.ingredient, drawsOver: data.bottleneck.drawsOver }
    : null
  const bestEffort = isRecord(data.bestEffort)
    && typeof data.bestEffort.count === 'number'
    && typeof data.bestEffort.coveredDraws === 'number'
    ? { count: data.bestEffort.count, coveredDraws: data.bestEffort.coveredDraws }
    : null
  return {
    available,
    text: data.text,
    count,
    draws,
    coveredDraws,
    saferCount,
    bestEffort,
    bottleneck,
    fitting: readPreviewRecipes(data.fitting),
    short: readPreviewRecipes(data.short),
    marketDenied: readStringList(data.marketDenied),
    marketPartial: readMarketPartial(data.marketPartial),
    marketRiskDraws: typeof data.marketRiskDraws === 'number' ? data.marketRiskDraws : 0,
    marketUnknownDraws: typeof data.marketUnknownDraws === 'number' ? data.marketUnknownDraws : 0,
    hasMarketEvidence: typeof data.hasMarketEvidence === 'boolean' ? data.hasMarketEvidence : false,
  }
}

function readJourneyReport(data: unknown): JourneyReport {
  if (!isRecord(data) || typeof data.available !== 'boolean' || typeof data.text !== 'string') {
    return { available: false, text: 'El asistente no está disponible' }
  }
  return { available: data.available, text: data.text }
}

function readAnalyticsFacts(data: unknown): AnalyticsFacts {
  if (!isRecord(data) || typeof data.from !== 'string' || typeof data.to !== 'string') {
    throw new Error('Respuesta de analítica inválida')
  }
  return {
    from: data.from,
    to: data.to,
    previousFrom: typeof data.previousFrom === 'string' ? data.previousFrom : data.from,
    previousTo: typeof data.previousTo === 'string' ? data.previousTo : data.to,
    granularity: data.granularity === 'hour' ? 'hour' : 'day',
    complete: data.complete === true,
    totals: readAnalyticsTotals(data.totals),
    previousTotals: readAnalyticsTotals(data.previousTotals),
    comparisons: Array.isArray(data.comparisons) ? data.comparisons.flatMap(readComparison) : [],
    buckets: Array.isArray(data.buckets) ? data.buckets.flatMap(readBucket) : [],
    ingredients: Array.isArray(data.ingredients) ? data.ingredients.flatMap(readIngredientMetric) : [],
    recipes: Array.isArray(data.recipes) ? data.recipes.flatMap(readRecipeMetric) : [],
    situations: Array.isArray(data.situations) ? data.situations.flatMap(readSituation) : [],
    notes: readStringList(data.notes),
  }
}

function readAnalyticsInsights(data: unknown): AnalyticsInsightsReply {
  if (!isRecord(data) || typeof data.available !== 'boolean' || typeof data.text !== 'string') {
    return unavailableInsights()
  }
  return {
    available: data.available,
    text: data.text,
    facts: readAnalyticsFacts(data.facts),
    insights: Array.isArray(data.insights) ? data.insights.flatMap(readInsight) : [],
  }
}

function unavailableInsights(): AnalyticsInsightsReply {
  return {
    available: false,
    text: ASSISTANT_UNAVAILABLE,
    facts: emptyAnalyticsFacts(),
    insights: [],
  }
}

function emptyAnalyticsFacts(): AnalyticsFacts {
  return {
    from: '',
    to: '',
    previousFrom: '',
    previousTo: '',
    granularity: 'day',
    complete: false,
    totals: null,
    previousTotals: null,
    comparisons: [],
    buckets: [],
    ingredients: [],
    recipes: [],
    situations: [],
    notes: [],
  }
}

function readAnalyticsTotals(value: unknown): AnalyticsFacts['totals'] {
  if (!isRecord(value)) return null
  if (typeof value.orders !== 'number') return null
  return {
    orders: value.orders,
    queued: numberOrZero(value.queued),
    preparing: numberOrZero(value.preparing),
    delivered: numberOrZero(value.delivered),
    failed: numberOrZero(value.failed),
    pending: numberOrZero(value.pending),
    purchaseCount: numberOrZero(value.purchaseCount),
    quantityBought: numberOrZero(value.quantityBought),
    avgCycleMs: typeof value.avgCycleMs === 'number' ? value.avgCycleMs : null,
    measuredCycles: numberOrZero(value.measuredCycles),
  }
}

function readComparison(value: unknown): AnalyticsComparison[] {
  if (!isRecord(value) || typeof value.metric !== 'string' || typeof value.current !== 'number' || typeof value.previous !== 'number') {
    return []
  }
  return [{
    metric: value.metric,
    current: value.current,
    previous: value.previous,
    absolute: typeof value.absolute === 'number' ? value.absolute : value.current - value.previous,
    percent: typeof value.percent === 'number' ? value.percent : null,
  }]
}

function readBucket(value: unknown): AnalyticsFacts['buckets'] {
  if (!isRecord(value) || typeof value.period !== 'string') return []
  return [{
    period: value.period,
    orders: numberOrZero(value.orders),
    delivered: numberOrZero(value.delivered),
    failed: numberOrZero(value.failed),
    pending: numberOrZero(value.pending),
    quantityBought: numberOrZero(value.quantityBought),
    purchaseCount: numberOrZero(value.purchaseCount),
    avgCycleMs: typeof value.avgCycleMs === 'number' ? value.avgCycleMs : null,
  }]
}

function readIngredientMetric(value: unknown): AnalyticsFacts['ingredients'] {
  if (!isRecord(value) || typeof value.ingredient !== 'string') return []
  return [{
    ingredient: value.ingredient,
    consumed: numberOrZero(value.consumed),
    deliveredPlates: numberOrZero(value.deliveredPlates),
    purchaseCount: numberOrZero(value.purchaseCount),
    quantityBought: numberOrZero(value.quantityBought),
    partialPurchases: numberOrZero(value.partialPurchases),
    failedOrders: numberOrZero(value.failedOrders),
    stockNow: numberOrZero(value.stockNow),
  }]
}

function readRecipeMetric(value: unknown): AnalyticsFacts['recipes'] {
  if (!isRecord(value) || typeof value.recipeId !== 'string' || typeof value.name !== 'string') return []
  return [{
    recipeId: value.recipeId,
    name: value.name,
    orders: numberOrZero(value.orders),
  }]
}

function readSituation(value: unknown): AnalyticsFacts['situations'] {
  if (!isRecord(value) || typeof value.code !== 'string' || typeof value.message !== 'string') return []
  if (value.level !== 'critical' && value.level !== 'attention' && value.level !== 'normal') return []
  return [{
    level: value.level,
    code: value.code,
    message: value.message,
    ingredient: typeof value.ingredient === 'string' ? value.ingredient : undefined,
    metric: typeof value.metric === 'string' ? value.metric : undefined,
    current: typeof value.current === 'number' ? value.current : undefined,
    previous: typeof value.previous === 'number' ? value.previous : undefined,
  }]
}

function readInsight(value: unknown): AnalyticsInsight[] {
  if (!isRecord(value)) return []
  if (typeof value.observation !== 'string' || typeof value.context !== 'string' || typeof value.recommendation !== 'string') {
    return []
  }
  if (!isRecord(value.evidence) || typeof value.evidence.period !== 'string' || typeof value.evidence.metric !== 'string' || typeof value.evidence.current !== 'number') {
    return []
  }
  return [{
    observation: value.observation,
    context: value.context,
    recommendation: value.recommendation,
    evidence: {
      period: value.evidence.period,
      metric: value.evidence.metric,
      current: value.evidence.current,
      previous: typeof value.evidence.previous === 'number' ? value.evidence.previous : undefined,
      absolute: typeof value.evidence.absolute === 'number' ? value.evidence.absolute : undefined,
      percent: typeof value.evidence.percent === 'number' ? value.evidence.percent : value.evidence.percent === null ? null : undefined,
    },
  }]
}

function numberOrZero(value: unknown): number {
  return typeof value === 'number' ? value : 0
}

function readPreviewRecipes(value: unknown): PreviewRecipe[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string' || typeof entry.name !== 'string') return []
    return [{ id: entry.id, name: entry.name }]
  })
}

function emptyPreview(count: number, text: string): BatchPreview {
  return {
    available: false,
    text,
    count,
    draws: 0,
    coveredDraws: 0,
    saferCount: 0,
    bestEffort: null,
    bottleneck: null,
    fitting: [],
    short: [],
    marketDenied: [],
    marketPartial: [],
    marketRiskDraws: 0,
    marketUnknownDraws: 0,
    hasMarketEvidence: false,
  }
}

function readStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((entry): entry is string => typeof entry === 'string')
}

function readMarketPartial(value: unknown): BatchPreview['marketPartial'] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (
      !isRecord(entry)
      || typeof entry.ingredient !== 'string'
      || typeof entry.requests !== 'number'
      || typeof entry.bought !== 'number'
    ) {
      return []
    }
    return [{ ingredient: entry.ingredient, requests: entry.requests, bought: entry.bought }]
  })
}

function readCreated(data: unknown): unknown[] {
  if (!isRecord(data) || !Array.isArray(data.created)) return []
  return data.created
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
