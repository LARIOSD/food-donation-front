import { Box, Typography } from '@mui/material'
import { ORDER_STATUS_LABEL } from '../labels'
import { statusInk, type ThemeMode } from '../statusVisual'
import type { OrderStatus } from '../types'

type StatusCountBadgeProps = {
  status: OrderStatus
  count: number
  mode: ThemeMode
  compact?: boolean
}

export function StatusCountBadge({ status, count, mode, compact = false }: StatusCountBadgeProps) {
  const ink = statusInk(status, mode)
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: compact ? 0.875 : 1,
        py: compact ? 0.25 : 0.35,
        borderRadius: 1,
        bgcolor: ink.surface,
        color: ink.ink,
      }}
    >
      <Box
        component="span"
        sx={{
          width: 8,
          height: 8,
          borderRadius: 0.5,
          bgcolor: ink.ink,
          flexShrink: 0,
        }}
      />
      <Typography
        component="span"
        variant="caption"
        sx={{ fontWeight: 500, lineHeight: 1.3, color: 'inherit', whiteSpace: 'nowrap' }}
      >
        {ORDER_STATUS_LABEL[status]}
      </Typography>
      <Typography
        component="span"
        variant="caption"
        sx={{
          fontFamily: 'Outfit, system-ui, sans-serif',
          fontWeight: 500,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1.3,
          color: 'inherit',
        }}
      >
        {count}
      </Typography>
    </Box>
  )
}
