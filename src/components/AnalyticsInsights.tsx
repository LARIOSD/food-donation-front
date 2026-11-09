import {
  Alert,
  Box,
  Button,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import { ANALYTICS_METRIC_LABEL, formatPercent, formatSigned } from '../analyticsLabels'
import type { AnalyticsInsight } from '../types'

type AnalyticsInsightsProps = {
  insights: AnalyticsInsight[]
  text: string | null
  loading: boolean
  error: string | null
  onRetry: () => void
}

export function AnalyticsInsights({ insights, text, loading, error, onRetry }: AnalyticsInsightsProps) {
  return (
    <Stack spacing={1.25}>
      <Typography variant="subtitle2" sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}>
        Insights
      </Typography>
      {loading && <LinearProgress />}
      {error && (
        <Alert
          severity="warning"
          action={(
            <Button color="inherit" size="small" onClick={onRetry} disabled={loading}>
              Reintentar
            </Button>
          )}
        >
          {error}
        </Alert>
      )}
      {!loading && !error && insights.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          {text ?? 'No hubo una interpretación fiable a partir de los hechos.'}
        </Typography>
      )}
      {insights.map((insight, index) => (
        <Box
          key={`${insight.evidence.metric}-${index}`}
          sx={{
            border: 1,
            borderColor: 'divider',
            borderRadius: 1.5,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ px: 1.75, py: 1.25, borderBottom: 1, borderColor: 'divider', bgcolor: 'action.hover' }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Datos
            </Typography>
            <Typography variant="caption" sx={{ fontVariantNumeric: 'tabular-nums', display: 'block' }}>
              Período {insight.evidence.period}
              {' · '}
              {ANALYTICS_METRIC_LABEL[insight.evidence.metric] ?? insight.evidence.metric}
              {' · '}
              actual {insight.evidence.current}
              {insight.evidence.previous !== undefined ? ` · anterior ${insight.evidence.previous}` : ''}
              {insight.evidence.absolute !== undefined ? ` · Δ ${formatSigned(insight.evidence.absolute)}` : ''}
              {insight.evidence.percent !== undefined ? ` · ${formatPercent(insight.evidence.percent)}` : ''}
            </Typography>
          </Box>
          <Box sx={{ px: 1.75, py: 1.25 }}>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Interpretación
            </Typography>
            <Typography variant="body2" sx={{ mb: 0.75 }}>
              {insight.observation}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {insight.context}
            </Typography>
          </Box>
          <Box
            sx={{
              px: 1.75,
              py: 1.25,
              borderTop: 1,
              borderColor: 'primary.main',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5 }}>
              Revisar
            </Typography>
            <Typography variant="body2">
              {insight.recommendation}
            </Typography>
          </Box>
        </Box>
      ))}
    </Stack>
  )
}
