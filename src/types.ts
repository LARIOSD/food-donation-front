export const ORDER_STATUSES = ['queued', 'preparing', 'delivered', 'failed'] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export const ORDER_EVENT_TYPES = ['queued', 'preparing', 'allocated', 'purchased', 'delivered', 'failed'] as const

export type OrderEventType = (typeof ORDER_EVENT_TYPES)[number]

const ORDER_STATUS_SET = new Set<string>(ORDER_STATUSES)
const ORDER_EVENT_TYPE_SET = new Set<string>(ORDER_EVENT_TYPES)

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === 'string' && ORDER_STATUS_SET.has(value)
}

export function isOrderEventType(value: unknown): value is OrderEventType {
  return typeof value === 'string' && ORDER_EVENT_TYPE_SET.has(value)
}

export type Order = {
  id: string
  recipeId: string
  status: OrderStatus
  error?: string
  createdAt?: string
}

export type Recipe = {
  id: string
  name: string
  items: Array<{ ingredient: string; quantity: number }>
}

export type OrderEvent = {
  orderId: string
  at: string
  type: OrderEventType
  data?: {
    items?: Array<{ ingredient: string; quantity: number }>
    ingredient?: string
    quantityBought?: number
    error?: string
    reason?: string
  }
}

export type ChatMessage = {
  role: 'user' | 'model'
  text: string
}

export type AssistantReply = {
  available: boolean
  text: string
  pendingAction?: { count: number }
  created?: Order[]
}

export type PreviewRecipe = {
  id: string
  name: string
}

export type PreviewBottleneck = {
  ingredient: string
  drawsOver: number
}

export type PreviewBestEffort = {
  count: number
  coveredDraws: number
}

export type MarketPartial = {
  ingredient: string
  requests: number
  bought: number
}

export type BatchPreview = {
  available: boolean
  text: string
  count: number
  draws: number
  coveredDraws: number
  saferCount: number
  bestEffort: PreviewBestEffort | null
  bottleneck: PreviewBottleneck | null
  fitting: PreviewRecipe[]
  short: PreviewRecipe[]
  marketDenied: string[]
  marketPartial: MarketPartial[]
  marketRiskDraws: number
  marketUnknownDraws: number
  hasMarketEvidence: boolean
}

export type JourneyReport = {
  available: boolean
  text: string
}

export type Purchase = {
  ingredient: string
  quantity: number
  quantityBought: number
  at: string
}

export type AnalyticsTotals = {
  orders: number
  queued: number
  preparing: number
  delivered: number
  failed: number
  pending: number
  purchaseCount: number
  quantityBought: number
  avgCycleMs: number | null
  measuredCycles: number
}

export type AnalyticsComparison = {
  metric: string
  current: number
  previous: number
  absolute: number
  percent: number | null
}

export type AnalyticsBucket = {
  period: string
  orders: number
  delivered: number
  failed: number
  pending: number
  quantityBought: number
  purchaseCount: number
  avgCycleMs: number | null
}

export type AnalyticsIngredient = {
  ingredient: string
  consumed: number
  deliveredPlates: number
  purchaseCount: number
  quantityBought: number
  partialPurchases: number
  failedOrders: number
  stockNow: number
}

export type AnalyticsRecipe = {
  recipeId: string
  name: string
  orders: number
}

export type AnalyticsSituation = {
  level: 'critical' | 'attention' | 'normal'
  code: string
  message: string
  ingredient?: string
  metric?: string
  current?: number
  previous?: number
}

export type AnalyticsInsightEvidence = {
  period: string
  metric: string
  current: number
  previous?: number
  absolute?: number
  percent?: number | null
}

export type AnalyticsInsight = {
  observation: string
  context: string
  recommendation: string
  evidence: AnalyticsInsightEvidence
}

export type AnalyticsFacts = {
  from: string
  to: string
  previousFrom: string
  previousTo: string
  granularity: 'hour' | 'day'
  complete: boolean
  totals: AnalyticsTotals | null
  previousTotals: AnalyticsTotals | null
  comparisons: AnalyticsComparison[]
  buckets: AnalyticsBucket[]
  ingredients: AnalyticsIngredient[]
  recipes: AnalyticsRecipe[]
  situations: AnalyticsSituation[]
  notes: string[]
}

export type AnalyticsInsightsReply = {
  available: boolean
  text: string
  facts: AnalyticsFacts
  insights: AnalyticsInsight[]
}
