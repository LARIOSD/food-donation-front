import { Alert, Box, Button, Dialog, DialogContent, DialogTitle, List, ListItem, ListItemText, Skeleton, Stack, Typography } from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'
import { dialogMotion, dialogMotionReduced, timelineStepTransition } from '../motion'
import { ORDER_EVENT_LABEL, PREPARATION_FAILURE } from '../labels'
import { eventToStatus, statusInk } from '../statusVisual'
import { useThemeMode } from '../themeMode'
import type { OrderEvent, OrderEventType, OrderStatus } from '../types'

type OrderTimelineDialogProps = {
  open: boolean
  events: OrderEvent[]
  loading: boolean
  error: string | null
  onRetry: () => void
  onClose: () => void
}

const steps: OrderEventType[] = ['queued', 'preparing', 'allocated', 'purchased', 'delivered']

type StepKind = 'done' | 'current' | 'pending' | 'failed' | 'muted'

type TimelineRow = {
  key: string
  type: OrderEventType
  kind: StepKind
  detail?: string
}

function buildRows(
  events: OrderEvent[],
  purchases: OrderEvent[],
  queued: OrderEvent | undefined,
  failed: OrderEvent | undefined,
  active: number,
): TimelineRow[] {
  const delivered = events.some((event) => event.type === 'delivered')
  const failedAt = failed
    ? Math.max(
      0,
      ...steps.map((type, index) => (events.some((event) => event.type === type) ? index : -1)),
    )
    : -1

  const rows: TimelineRow[] = steps.map((type, index) => {
    const reached = events.some((event) => event.type === type)
    const completed = (reached && index < active) || (type === 'delivered' && delivered)
    const isCurrent = index === active && !delivered && !failed

    let kind: StepKind = 'pending'
    if (failed && index > failedAt) kind = 'muted'
    else if (completed) kind = 'done'
    else if (isCurrent) kind = 'current'
    else if (reached) kind = 'done'
    else kind = 'pending'

    let detail: string | undefined
    if (type === 'queued' && queued?.data?.reason) detail = queued.data.reason
    if (type === 'purchased' && purchases.length === 0 && (completed || isCurrent || reached)) {
      detail = 'No hubo compras necesarias'
    }

    return { key: type, type, kind, detail }
  })

  if (failed) {
    const insertAt = Math.min(failedAt + 1, rows.length)
    rows.splice(insertAt, 0, {
      key: 'failed',
      type: 'failed',
      kind: 'failed',
      detail: failed.data?.error || PREPARATION_FAILURE,
    })
  }

  return rows
}

export function OrderTimelineDialog({ open, events, loading, error, onRetry, onClose }: OrderTimelineDialogProps) {
  const { mode } = useThemeMode()
  const reduced = useReducedMotion()
  const motionProps = reduced ? dialogMotionReduced : dialogMotion
  const purchases = events.filter((event) => event.type === 'purchased')
  const allocatedEvent = events.find((event) => event.type === 'allocated')
  const queued = events.find((event) => event.type === 'queued')
  const failed = events.find((event) => event.type === 'failed')
  const active = Math.max(0, steps.reduce((acc, type, index) => events.some((event) => event.type === type) ? Math.max(acc, index) : acc, 0))
  const rows = buildRows(events, purchases, queued, failed, active)
  const failedInk = statusInk('failed', mode)

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      TransitionProps={{ timeout: 0 }}
      PaperProps={{
        sx: { overflow: 'hidden' },
      }}
    >
      <Box component={motion.div} key={open ? 'open' : 'closed'} {...motionProps}>
        <DialogTitle sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}>
          Proceso
        </DialogTitle>
        <DialogContent>
          {loading && events.length === 0 ? (
            <Stack spacing={1} sx={{ mt: 1 }}>
              {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} height={24} />)}
            </Stack>
          ) : events.length === 0 && error ? (
            <Alert
              severity="error"
              action={(
                <Button color="inherit" size="small" onClick={onRetry} disabled={loading}>
                  Reintentar
                </Button>
              )}
            >
              {error}
            </Alert>
          ) : events.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Este plato aún no tiene recorrido.
            </Typography>
          ) : (
            <Box>
              {error && (
                <Alert
                  severity="warning"
                  sx={{ mb: 1.5 }}
                  action={(
                    <Button color="inherit" size="small" onClick={onRetry} disabled={loading}>
                      Reintentar
                    </Button>
                  )}
                >
                  {error}
                </Alert>
              )}
              <Stack spacing={0}>
                {rows.map((row, index) => {
                  const status = eventToStatus(row.type)
                  const ink = statusInk(status, mode)
                  const labelColor = stepLabelColor(row.kind, status, mode)
                  return (
                    <Box
                      component={motion.div}
                      key={row.key}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={timelineStepTransition(index, Boolean(reduced))}
                      sx={{
                        display: 'grid',
                        gridTemplateColumns: '16px 1fr',
                        gap: 1.25,
                        py: 1,
                        borderBottom: index === rows.length - 1 ? 0 : 1,
                        borderColor: 'divider',
                        opacity: row.kind === 'muted' ? 0.4 : 1,
                      }}
                    >
                      <StepDot kind={row.kind} ink={ink.ink} />
                      <Box>
                        <Stack direction="row" alignItems="baseline" justifyContent="space-between" spacing={1}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: row.kind === 'current' || row.kind === 'failed' ? 500 : 400,
                              color: labelColor,
                            }}
                          >
                            {ORDER_EVENT_LABEL[row.type]}
                          </Typography>
                          {row.kind === 'current' && (
                            <Typography
                              variant="caption"
                              sx={{ fontWeight: 500, flexShrink: 0, color: ink.ink }}
                            >
                              Ahora
                            </Typography>
                          )}
                        </Stack>
                        {row.detail && row.type !== 'purchased' && row.type !== 'allocated' && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
                            {row.detail}
                          </Typography>
                        )}
                        {row.type === 'allocated' && row.kind !== 'pending' && row.kind !== 'muted' && (
                          <Box sx={{ mt: 0.35 }}>
                            {(allocatedEvent?.data?.items ?? []).length === 0 ? (
                              <Typography variant="body2" color="text.secondary">
                                Sin detalle de insumos
                              </Typography>
                            ) : (
                              <List dense disablePadding>
                                {(allocatedEvent?.data?.items ?? []).map((item, itemIndex) => (
                                  <ListItem key={`${item.ingredient}-${itemIndex}`} sx={{ px: 0, py: 0.25 }}>
                                    <ListItemText
                                      primary={`${item.ingredient} × ${item.quantity}`}
                                      primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                                    />
                                  </ListItem>
                                ))}
                              </List>
                            )}
                          </Box>
                        )}
                        {row.type === 'purchased' && row.kind !== 'pending' && row.kind !== 'muted' && (
                          <Box sx={{ mt: 0.35 }}>
                            {purchases.length === 0 ? (
                              <Typography variant="body2" color="text.secondary">
                                No hubo compras necesarias
                              </Typography>
                            ) : (
                              <List dense disablePadding>
                                {purchases.map((event, purchaseIndex) => (
                                  <ListItem key={`${event.at}-${purchaseIndex}`} sx={{ px: 0, py: 0.25 }}>
                                    <ListItemText
                                      primary={`${new Date(event.at).toLocaleString()} · ${event.data?.ingredient ?? 'ingrediente'} +${event.data?.quantityBought ?? 0}`}
                                      primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
                                    />
                                  </ListItem>
                                ))}
                              </List>
                            )}
                          </Box>
                        )}
                      </Box>
                    </Box>
                  )
                })}
              </Stack>
              {failed && (
                <Alert
                  sx={{
                    mt: 1.5,
                    bgcolor: failedInk.surface,
                    color: failedInk.ink,
                    borderColor: failedInk.ink,
                    '& .MuiAlert-icon': { color: failedInk.ink },
                  }}
                  severity="error"
                >
                  {ORDER_EVENT_LABEL.failed}: {failed.data?.error || PREPARATION_FAILURE}
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
      </Box>
    </Dialog>
  )
}

type StepDotProps = {
  kind: StepKind
  ink: string
}

function StepDot({ kind, ink }: StepDotProps) {
  if (kind === 'failed' || kind === 'current') {
    return (
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: 0.5,
          mt: 0.6,
          bgcolor: ink,
        }}
      />
    )
  }

  if (kind === 'done') {
    return (
      <Box
        sx={{
          width: 8,
          height: 8,
          borderRadius: 0.5,
          mt: 0.6,
          bgcolor: ink,
          opacity: 0.55,
        }}
      />
    )
  }

  return (
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: 0.5,
        mt: 0.6,
        bgcolor: 'transparent',
        border: 1,
        borderColor: 'divider',
        opacity: kind === 'muted' ? 0.5 : 1,
      }}
    />
  )
}

function stepLabelColor(
  kind: StepKind,
  status: OrderStatus,
  mode: 'light' | 'dark',
): string {
  if (kind === 'pending' || kind === 'muted') return 'text.secondary'
  return statusInk(status, mode).ink
}
