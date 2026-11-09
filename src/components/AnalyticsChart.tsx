import { useMemo, useState } from 'react'
import { Box, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material'
import { formatCycle, formatPeriod } from '../analyticsLabels'
import { statusInk } from '../statusVisual'
import { useThemeMode } from '../themeMode'
import type { AnalyticsBucket } from '../types'

type ChartMode = 'volume' | 'cycle'

type AnalyticsChartProps = {
  buckets: AnalyticsBucket[]
  granularity: 'hour' | 'day'
}

export function AnalyticsChart({ buckets, granularity }: AnalyticsChartProps) {
  const { mode } = useThemeMode()
  const [chartMode, setChartMode] = useState<ChartMode>('volume')
  const width = 640
  const height = 220
  const pad = { top: 16, right: 16, bottom: 36, left: 44 }
  const plotW = width - pad.left - pad.right
  const plotH = height - pad.top - pad.bottom

  const series = useMemo(() => {
    if (chartMode === 'cycle') {
      return [{
        key: 'avgCycleMs',
        label: 'Tiempo medio',
        color: statusInk('preparing', mode).ink,
        values: buckets.map((bucket) => bucket.avgCycleMs ?? 0),
      }]
    }
    return [
      {
        key: 'orders',
        label: 'Pedidos',
        color: statusInk('queued', mode).ink,
        values: buckets.map((bucket) => bucket.orders),
      },
      {
        key: 'delivered',
        label: 'Servidos',
        color: statusInk('delivered', mode).ink,
        values: buckets.map((bucket) => bucket.delivered),
      },
      {
        key: 'failed',
        label: 'No se pudo',
        color: statusInk('failed', mode).ink,
        values: buckets.map((bucket) => bucket.failed),
      },
    ]
  }, [buckets, chartMode, mode])

  const maxValue = Math.max(1, ...series.flatMap((entry) => entry.values))
  const midValue = maxValue / 2
  const yTicks = [
    { value: maxValue, label: formatAxisValue(maxValue, chartMode) },
    { value: midValue, label: formatAxisValue(midValue, chartMode) },
    { value: 0, label: formatAxisValue(0, chartMode) },
  ]

  return (
    <Stack spacing={1}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap spacing={1}>
        <Typography variant="subtitle2" sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}>
          Evolución
        </Typography>
        <ToggleButtonGroup
          exclusive
          size="small"
          value={chartMode}
          onChange={(_, value: ChartMode | null) => {
            if (value) setChartMode(value)
          }}
          sx={{ flexWrap: 'wrap' }}
        >
          <ToggleButton value="volume">Pedidos</ToggleButton>
          <ToggleButton value="cycle">Tiempo medio</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      {buckets.length === 0 ? (
        <Typography variant="body2" color="text.secondary">Sin datos en el rango.</Typography>
      ) : (
        <Box sx={{ width: '100%' }}>
          <Box
            component="svg"
            viewBox={`0 0 ${width} ${height}`}
            role="img"
            aria-label="Gráfica de evolución operativa"
            sx={{ width: '100%', height: 'auto', display: 'block' }}
          >
            {yTicks.map((tick) => {
              const y = pad.top + plotH - (tick.value / maxValue) * plotH
              return (
                <g key={tick.label}>
                  <line
                    x1={pad.left}
                    y1={y}
                    x2={pad.left + plotW}
                    y2={y}
                    stroke="currentColor"
                    opacity={tick.value === 0 ? 0.25 : 0.12}
                  />
                  <text
                    x={pad.left - 8}
                    y={y + 3}
                    textAnchor="end"
                    fontSize="10"
                    fill="currentColor"
                    opacity={0.7}
                  >
                    {tick.label}
                  </text>
                </g>
              )
            })}
            {series.map((entry) => {
              const points = entry.values.map((value, index) => {
                const x = pad.left + (buckets.length === 1 ? plotW / 2 : (index / (buckets.length - 1)) * plotW)
                const y = pad.top + plotH - (value / maxValue) * plotH
                return `${x},${y}`
              }).join(' ')
              return (
                <polyline
                  key={entry.key}
                  fill="none"
                  stroke={entry.color}
                  strokeWidth={2}
                  points={points}
                />
              )
            })}
            {buckets.map((bucket, index) => {
              const x = pad.left + (buckets.length === 1 ? plotW / 2 : (index / (buckets.length - 1)) * plotW)
              const show = index === 0 || index === buckets.length - 1 || index % Math.ceil(buckets.length / 6) === 0
              if (!show) return null
              return (
                <text
                  key={bucket.period}
                  x={x}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  opacity={0.7}
                >
                  {formatPeriod(bucket.period, granularity)}
                </text>
              )
            })}
          </Box>
          <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
            {series.map((entry) => (
              <Typography key={entry.key} variant="caption" sx={{ color: entry.color }}>
                {entry.label}
                {chartMode === 'cycle' && buckets.some((bucket) => bucket.avgCycleMs !== null)
                  ? ` · máx ${formatCycle(Math.max(...buckets.map((bucket) => bucket.avgCycleMs ?? 0)))}`
                  : ''}
              </Typography>
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  )
}

function formatAxisValue(value: number, chartMode: ChartMode): string {
  if (chartMode === 'cycle') {
    if (value === 0) return '0'
    return formatCycle(value)
  }
  if (value === 0) return '0'
  if (Number.isInteger(value)) return String(value)
  return value.toFixed(1)
}
