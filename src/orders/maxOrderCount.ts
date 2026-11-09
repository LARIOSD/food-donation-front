export const MAX_ORDER_COUNT = 1000

export function isValidOrderCount(count: number): boolean {
  return Number.isInteger(count) && count >= 1 && count <= MAX_ORDER_COUNT
}
