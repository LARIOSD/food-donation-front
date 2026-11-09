import { Alert, Button, Stack, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material'
import type { AnalyticsRangePreset } from '../hooks/useAnalytics'

type AnalyticsFiltersProps = {
  preset: AnalyticsRangePreset
  customFrom: string
  customTo: string
  onPreset: (preset: AnalyticsRangePreset) => void
  onCustomFrom: (value: string) => void
  onCustomTo: (value: string) => void
  onApplyCustom: () => void
  rangeError: string | null
  disabled: boolean
}

export function AnalyticsFilters({
  preset,
  customFrom,
  customTo,
  onPreset,
  onCustomFrom,
  onCustomTo,
  onApplyCustom,
  rangeError,
  disabled,
}: AnalyticsFiltersProps) {
  return (
    <Stack spacing={1.5}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={preset === 'custom' ? null : preset}
        onChange={(_, value: AnalyticsRangePreset | null) => {
          if (value) onPreset(value)
        }}
        aria-label="Rango de analítica"
        sx={{ flexWrap: 'wrap' }}
      >
        <ToggleButton value="today" disabled={disabled}>Hoy</ToggleButton>
        <ToggleButton value="7d" disabled={disabled}>7 días</ToggleButton>
        <ToggleButton value="30d" disabled={disabled}>30 días</ToggleButton>
      </ToggleButtonGroup>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
        <TextField
          label="Desde"
          type="date"
          size="small"
          value={customFrom}
          onChange={(event) => onCustomFrom(event.target.value)}
          disabled={disabled}
          error={Boolean(rangeError)}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          label="Hasta"
          type="date"
          size="small"
          value={customTo}
          onChange={(event) => onCustomTo(event.target.value)}
          disabled={disabled}
          error={Boolean(rangeError)}
          InputLabelProps={{ shrink: true }}
        />
        <Button variant="outlined" onClick={onApplyCustom} disabled={disabled}>
          Aplicar rango
        </Button>
      </Stack>
      {rangeError && <Alert severity="warning">{rangeError}</Alert>}
    </Stack>
  )
}
