import { useMemo } from 'react'
import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import type { Order } from '../types'
import { ChatMarkdown } from './ChatMarkdown'

type JourneyReportPanelProps = {
  orders: Order[]
  loading: boolean
  reportText: string | null
  reportLoading: boolean
  reportError: string | null
  onReport: () => void
}

export function JourneyReportPanel({
  orders,
  loading,
  reportText,
  reportLoading,
  reportError,
  onReport,
}: JourneyReportPanelProps) {
  const anyPlate = useMemo(
    () => orders.some((order) => order.status === 'delivered' || order.status === 'failed'),
    [orders],
  )

  return (
    <Stack spacing={1.25}>
      <Button
        variant="outlined"
        onClick={onReport}
        disabled={loading || reportLoading || !anyPlate}
        sx={{ alignSelf: 'flex-start' }}
      >
        {reportLoading ? 'Redactando…' : 'Redactar informe'}
      </Button>
      {reportLoading && <LinearProgress />}
      {reportError && (
        <Alert
          severity="warning"
          action={(
            <Button color="inherit" size="small" onClick={onReport} disabled={loading || reportLoading || !anyPlate}>
              Reintentar
            </Button>
          )}
        >
          {reportError}
        </Alert>
      )}
      {reportText && (
        <Box
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 1.5,
            bgcolor: 'action.hover',
            px: 2,
            py: 1.75,
          }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
            Interpretación del asistente
          </Typography>
          <ChatMarkdown text={reportText} />
        </Box>
      )}
      {!anyPlate && !loading && (
        <Typography variant="caption" color="text.secondary">
          El informe sale cuando haya platos entregados o fallidos.
        </Typography>
      )}
    </Stack>
  )
}
