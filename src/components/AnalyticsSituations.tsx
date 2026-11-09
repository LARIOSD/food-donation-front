import { Alert, Stack, Typography } from '@mui/material'
import type { AnalyticsSituation } from '../types'

type AnalyticsSituationsProps = {
  situations: AnalyticsSituation[]
}

export function AnalyticsSituations({ situations }: AnalyticsSituationsProps) {
  const calmOnly = situations.length > 0 && situations.every((situation) => situation.level === 'normal')

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2" sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}>
        Situaciones
      </Typography>
      {calmOnly ? (
        <Typography variant="body2" color="text.secondary">
          {situations[0]?.message ?? 'Operación dentro del comportamiento esperado para el período.'}
        </Typography>
      ) : (
        situations.map((situation) => (
          situation.level === 'normal' ? (
            <Typography
              key={`${situation.code}-${situation.ingredient ?? situation.metric ?? 'all'}`}
              variant="body2"
              color="text.secondary"
            >
              {situation.message}
            </Typography>
          ) : (
            <Alert
              key={`${situation.code}-${situation.ingredient ?? situation.metric ?? 'all'}`}
              severity={toAlertSeverity(situation.level)}
              variant="outlined"
            >
              {situation.message}
            </Alert>
          )
        ))
      )}
    </Stack>
  )
}

function toAlertSeverity(level: Exclude<AnalyticsSituation['level'], 'normal'>): 'error' | 'warning' {
  if (level === 'critical') return 'error'
  return 'warning'
}
