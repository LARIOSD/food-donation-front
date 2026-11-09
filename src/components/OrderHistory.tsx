import { useEffect, useMemo, useState } from 'react'
import { Box, Button, Card, CardContent, Pagination, Skeleton, Stack, Typography } from '@mui/material'
import { formatOrderWhen } from '../formatOrderWhen'
import { useNow } from '../hooks/useNow'
import { VIEW_PROCESS } from '../labels'
import { statusInk } from '../statusVisual'
import { useThemeMode } from '../themeMode'
import type { Order, Recipe } from '../types'
import { StatusChip } from './StatusChip'
import { StatusCountBadge } from './StatusCountBadge'

const PAGE_SIZE = 30

type OrderHistoryProps = {
  orders: Order[]
  recipesById: Record<string, Recipe>
  loading: boolean
  onOpen: (orderId: string) => void
  embedded?: boolean
}

export function OrderHistory({ orders, recipesById, loading, onOpen, embedded = false }: OrderHistoryProps) {
  const now = useNow()
  const { mode } = useThemeMode()
  const [page, setPage] = useState(1)

  const finished = useMemo(
    () => [...orders].reverse().filter((order) => order.status === 'delivered' || order.status === 'failed'),
    [orders],
  )
  const pageCount = Math.max(1, Math.ceil(finished.length / PAGE_SIZE))
  const currentPage = Math.min(page, pageCount)
  const history = finished.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  const deliveredCount = finished.filter((order) => order.status === 'delivered').length
  const failedCount = finished.filter((order) => order.status === 'failed').length
  const rangeFrom = finished.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const rangeTo = Math.min(currentPage * PAGE_SIZE, finished.length)
  const showPager = finished.length > PAGE_SIZE

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount))
  }, [pageCount])

  const body = (
    <>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1}
        sx={{ minWidth: 0 }}
      >
        <Typography
          variant={embedded ? 'subtitle1' : 'h6'}
          sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}
        >
          Pedidos
        </Typography>
        {!loading && (
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ minWidth: 0 }}>
            <StatusCountBadge status="delivered" count={deliveredCount} mode={mode} compact />
            <StatusCountBadge status="failed" count={failedCount} mode={mode} compact />
          </Stack>
        )}
      </Stack>
      {loading ? (
        <Stack spacing={1} sx={{ mt: 1.5 }}>
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} height={36} />)}
        </Stack>
      ) : finished.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Aún no hay platos servidos.
        </Typography>
      ) : (
        <>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 1.25, fontVariantNumeric: 'tabular-nums' }}
          >
            {rangeFrom}–{rangeTo} de {finished.length}
          </Typography>
          <Stack
            spacing={0}
            sx={{ mt: 0.75, maxHeight: 320, overflowY: 'auto', overflowX: 'hidden', minWidth: 0 }}
            divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}
          >
            {history.map((order) => {
              const recipeName = recipesById[order.recipeId]?.name ?? order.recipeId
              const when = order.createdAt ? formatOrderWhen(order.createdAt, now) : ''
              const ink = statusInk(order.status, mode)
              return (
                <Stack
                  key={order.id}
                  direction="row"
                  alignItems="stretch"
                  spacing={1.25}
                  sx={{ py: 1.1, minWidth: 0 }}
                >
                  <Box
                    sx={{
                      width: 2,
                      flexShrink: 0,
                      borderRadius: 0.5,
                      bgcolor: ink.ink,
                    }}
                  />
                  <Stack
                    direction="row"
                    alignItems="flex-start"
                    justifyContent="space-between"
                    spacing={1.5}
                    sx={{ flex: 1, minWidth: 0 }}
                  >
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>
                        {recipeName}
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.4, flexWrap: 'wrap' }}>
                        <StatusChip status={order.status} mode={mode} />
                        {when ? (
                          <Typography variant="caption" color="text.secondary">
                            {when}
                          </Typography>
                        ) : null}
                      </Stack>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: 'block',
                          mt: 0.35,
                          fontVariantNumeric: 'tabular-nums',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {order.error ? `${order.id} · ${order.error}` : order.id}
                      </Typography>
                    </Box>
                    <Button size="small" variant="text" onClick={() => onOpen(order.id)} sx={{ flexShrink: 0 }}>
                      {VIEW_PROCESS}
                    </Button>
                  </Stack>
                </Stack>
              )
            })}
          </Stack>
          {showPager && (
            <Pagination
              count={pageCount}
              page={currentPage}
              onChange={(_event, next) => setPage(next)}
              color="primary"
              size="small"
              siblingCount={0}
              sx={{ mt: 1.5, display: 'flex', justifyContent: 'center' }}
              aria-label="Páginas del historial de pedidos"
            />
          )}
        </>
      )}
    </>
  )

  if (embedded) return <Box sx={{ minWidth: 0 }}>{body}</Box>

  return (
    <Card>
      <CardContent>{body}</CardContent>
    </Card>
  )
}
