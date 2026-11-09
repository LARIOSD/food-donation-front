import { Box, Button, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { formatOrderWhen } from '../formatOrderWhen'
import { useNow } from '../hooks/useNow'
import {
  layoutTransition,
  ticketEnter,
  ticketEnterReduced,
} from '../motion'
import { VIEW_PROCESS } from '../labels'
import { statusInk } from '../statusVisual'
import { useThemeMode } from '../themeMode'
import type { Order, OrderStatus, Recipe } from '../types'
import { StatusCountBadge } from './StatusCountBadge'

type PreparingOrdersProps = {
  orders: Order[]
  recipesById: Record<string, Recipe>
  loading: boolean
  onOpen: (orderId: string) => void
}

type PassGroup = {
  status: Extract<OrderStatus, 'preparing' | 'queued'>
  orders: Order[]
}

export function PreparingOrders({ orders, recipesById, loading, onOpen }: PreparingOrdersProps) {
  const now = useNow()
  const { mode } = useThemeMode()
  const reduced = useReducedMotion()
  const active = orders.filter((order) => order.status === 'queued' || order.status === 'preparing')
  const preparing = active.filter((order) => order.status === 'preparing')
  const queued = active.filter((order) => order.status === 'queued')
  const groups: PassGroup[] = [
    ...(preparing.length > 0 ? [{ status: 'preparing' as const, orders: preparing }] : []),
    ...(queued.length > 0 ? [{ status: 'queued' as const, orders: queued }] : []),
  ]
  const enter = reduced ? ticketEnterReduced : ticketEnter

  return (
    <Card
      sx={{
        height: '100%',
        maxHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        minHeight: 0,
      }}
    >
      <CardContent
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          overflow: 'hidden',
          '&:last-child': { pb: 2 },
        }}
      >
        <Typography
          variant="h6"
          sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560, flexShrink: 0 }}
        >
          Pase
        </Typography>
        {loading ? (
          <Stack spacing={1.25} sx={{ mt: 2 }}>
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} variant="rounded" height={64} />
            ))}
          </Stack>
        ) : active.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            El pase está limpio.
          </Typography>
        ) : (
          <LayoutGroup>
            <Stack
              spacing={2}
              sx={{
                mt: 2,
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                maxHeight: { xs: 360, md: 'none' },
              }}
            >
              {groups.map((group) => {
                const ink = statusInk(group.status, mode)
                return (
                  <Box key={group.status}>
                    <Box sx={{ mb: 1 }}>
                      <StatusCountBadge status={group.status} count={group.orders.length} mode={mode} />
                    </Box>
                    <Stack spacing={1.25}>
                      <AnimatePresence initial={false} mode="popLayout">
                        {group.orders.map((order) => {
                          const recipeName = recipesById[order.recipeId]?.name ?? order.recipeId
                          const when = order.createdAt ? formatOrderWhen(order.createdAt, now) : ''
                          return (
                            <Box
                              component={motion.div}
                              layout
                              key={order.id}
                              {...enter}
                              transition={{ ...enter.transition, layout: layoutTransition }}
                              sx={{
                                border: 1,
                                borderColor: 'divider',
                                borderRadius: 1.5,
                                px: 1.5,
                                py: 1.25,
                                pb: order.status === 'preparing' ? 1.5 : 1.25,
                                pl: 1.75,
                                position: 'relative',
                                overflow: 'hidden',
                                bgcolor: 'background.paper',
                                borderLeftWidth: 2,
                                borderLeftColor: ink.ink,
                              }}
                            >
                              <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1.5}>
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography
                                    variant="subtitle1"
                                    sx={{
                                      fontFamily: 'Outfit, system-ui, sans-serif',
                                      fontWeight: 500,
                                      fontSize: { xs: '1rem', md: '1.1rem' },
                                      lineHeight: 1.3,
                                    }}
                                  >
                                    {recipeName}
                                  </Typography>
                                  {when ? (
                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                      {when}
                                    </Typography>
                                  ) : null}
                                  <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    sx={{ display: 'block', mt: 0.35, fontVariantNumeric: 'tabular-nums' }}
                                  >
                                    {order.id}
                                  </Typography>
                                </Box>
                                <Button
                                  size="small"
                                  variant="text"
                                  onClick={() => onOpen(order.id)}
                                  sx={{ flexShrink: 0, minHeight: 44, px: 1.25 }}
                                >
                                  {VIEW_PROCESS}
                                </Button>
                              </Stack>
                              {order.status === 'preparing' && (
                                <Box
                                  aria-hidden
                                  sx={{
                                    position: 'absolute',
                                    left: 0,
                                    right: 0,
                                    bottom: 0,
                                    height: 3,
                                    overflow: 'hidden',
                                    pointerEvents: 'none',
                                  }}
                                >
                                  <Box
                                    sx={{
                                      height: 3,
                                      width: reduced ? '35%' : '40%',
                                      margin: '0 auto',
                                      background: `linear-gradient(90deg, transparent 0%, ${ink.ink} 45%, ${ink.ink} 55%, transparent 100%)`,
                                      filter: 'blur(1.5px)',
                                      opacity: 0.9,
                                      ...(reduced
                                        ? {}
                                        : {
                                            margin: 0,
                                            animation: 'fogonRail 2.8s ease-in-out infinite',
                                            '@keyframes fogonRail': {
                                              '0%': { transform: 'translateX(-100%)' },
                                              '100%': { transform: 'translateX(350%)' },
                                            },
                                            '@media (prefers-reduced-motion: reduce)': {
                                              animation: 'none',
                                              width: '35%',
                                              transform: 'none',
                                              margin: '0 auto',
                                            },
                                          }),
                                    }}
                                  />
                                </Box>
                              )}
                            </Box>
                          )
                        })}
                      </AnimatePresence>
                    </Stack>
                  </Box>
                )
              })}
            </Stack>
          </LayoutGroup>
        )}
      </CardContent>
    </Card>
  )
}
