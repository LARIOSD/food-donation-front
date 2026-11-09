import { Alert, Button, Skeleton, Stack, Typography } from '@mui/material'
import { formatCycle, formatPercent, formatSigned } from '../analyticsLabels'
import { useAnalytics } from '../hooks/useAnalytics'
import type { AnalyticsComparison } from '../types'
import { AnalyticsChart } from './AnalyticsChart'
import { AnalyticsDetailTables } from './AnalyticsDetailTables'
import { AnalyticsFilters } from './AnalyticsFilters'
import { AnalyticsInsights } from './AnalyticsInsights'
import { AnalyticsSituations } from './AnalyticsSituations'
import { AnalyticsTable } from './AnalyticsTable'

type AnalyticsPanelProps = {
  active: boolean
}

export function AnalyticsPanel({ active }: AnalyticsPanelProps) {
  const analytics = useAnalytics(active)
  const comparisonsByMetric = new Map(
    (analytics.facts?.comparisons ?? []).map((row) => [row.metric, row]),
  )

  return (
    <Stack spacing={2}>
      <AnalyticsFilters
        preset={analytics.preset}
        customFrom={analytics.customFrom}
        customTo={analytics.customTo}
        onPreset={analytics.applyPreset}
        onCustomFrom={analytics.setCustomFrom}
        onCustomTo={analytics.setCustomTo}
        onApplyCustom={analytics.applyCustom}
        rangeError={analytics.rangeError}
        disabled={analytics.loading}
      />

      {analytics.error && (
        <Alert
          severity="error"
          action={(
            <Button color="inherit" size="small" onClick={analytics.retryFacts} disabled={analytics.loading}>
              Reintentar
            </Button>
          )}
        >
          {analytics.error}
        </Alert>
      )}

      {analytics.loading && (
        <Stack spacing={1}>
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} variant="rounded" height={36} />
          ))}
        </Stack>
      )}

      {!analytics.loading && analytics.facts && (
        <>
          {!analytics.facts.complete && (
            <Alert severity="warning">
              El rango supera el tope de pedidos. Acota las fechas para ver métricas e insights.
            </Alert>
          )}

          {analytics.facts.complete && analytics.facts.totals && analytics.facts.totals.orders === 0 && (
            <Typography variant="body2" color="text.secondary">
              No hay pedidos en el período analizado.
            </Typography>
          )}

          {analytics.facts.complete && analytics.facts.totals && analytics.facts.totals.orders > 0 && (
            <>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <MetricChip
                  label="Pedidos"
                  value={String(analytics.facts.totals.orders)}
                  comparison={comparisonsByMetric.get('orders')}
                />
                <MetricChip
                  label="Servidos"
                  value={String(analytics.facts.totals.delivered)}
                  comparison={comparisonsByMetric.get('delivered')}
                />
                <MetricChip
                  label="Pendientes"
                  value={String(analytics.facts.totals.pending)}
                  comparison={comparisonsByMetric.get('pending')}
                />
                <MetricChip
                  label="No se pudo"
                  value={String(analytics.facts.totals.failed)}
                  comparison={comparisonsByMetric.get('failed')}
                />
                <MetricChip
                  label="Compras"
                  value={String(analytics.facts.totals.purchaseCount)}
                  comparison={comparisonsByMetric.get('purchaseCount')}
                />
                <MetricChip
                  label="Tiempo medio"
                  value={formatCycle(analytics.facts.totals.avgCycleMs)}
                  comparison={comparisonsByMetric.get('avgCycleMs')}
                  cycle
                />
              </Stack>

              <AnalyticsChart buckets={analytics.facts.buckets} granularity={analytics.facts.granularity} />
              <AnalyticsSituations situations={analytics.facts.situations} />
              <AnalyticsInsights
                insights={analytics.insights}
                text={analytics.insightsText}
                loading={analytics.insightsLoading}
                error={analytics.insightsError}
                onRetry={analytics.retryInsights}
              />
              <AnalyticsDetailTables
                ingredients={analytics.facts.ingredients}
                recipes={analytics.facts.recipes}
              />
              <AnalyticsTable buckets={analytics.facts.buckets} granularity={analytics.facts.granularity} />
            </>
          )}

          {analytics.facts.notes.length > 0 && (
            <Stack spacing={0.5}>
              {analytics.facts.notes.map((note) => (
                <Typography key={note} variant="caption" color="text.secondary">
                  {note}
                </Typography>
              ))}
            </Stack>
          )}
        </>
      )}
    </Stack>
  )
}

type MetricChipProps = {
  label: string
  value: string
  comparison?: AnalyticsComparison
  cycle?: boolean
}

function MetricChip({ label, value, comparison, cycle = false }: MetricChipProps) {
  return (
    <Stack
      spacing={0.25}
      sx={{
        border: 1,
        borderColor: 'divider',
        borderRadius: 1.5,
        px: 1.5,
        py: 1,
        minWidth: 110,
      }}
    >
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>{value}</Typography>
      {comparison && (
        <Typography variant="caption" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {cycle
            ? formatSigned(Math.round(comparison.absolute))
            : formatSigned(comparison.absolute)}
          {' · '}
          {formatPercent(comparison.percent)}
        </Typography>
      )}
    </Stack>
  )
}
