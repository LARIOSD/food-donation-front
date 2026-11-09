import { Box, Typography } from '@mui/material'
import { ORDER_STATUS_LABEL } from '../labels'
import { statusInk, type ThemeMode } from '../statusVisual'
import type { OrderStatus } from '../types'

type StatusChipProps = {
  status: OrderStatus
  mode: ThemeMode
}

export function StatusChip({ status, mode }: StatusChipProps) {
  const ink = statusInk(status, mode)
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 0.875,
        py: 0.25,
        borderRadius: 1,
        bgcolor: ink.surface,
        color: ink.ink,
        maxWidth: '100%',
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
        sx={{
          fontWeight: 500,
          lineHeight: 1.3,
          color: 'inherit',
          whiteSpace: 'nowrap',
        }}
      >
        {ORDER_STATUS_LABEL[status]}
      </Typography>
    </Box>
  )
}
