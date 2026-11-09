import { useEffect, useId, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  IconButton,
  InputBase,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded'
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded'
import { submitPulse, submitPulseReduced } from '../motion'
import { MAX_ORDER_COUNT, isValidOrderCount } from '../orders/maxOrderCount'
import type { BatchPreview } from '../types'
import { BatchPreviewPanel } from './BatchPreviewPanel'

type OrderFormProps = {
  submitting: boolean
  onSubmit: (count: number) => void
  preview: BatchPreview | null
  previewLoading: boolean
  previewError: string | null
  onPreview: (count: number) => void
  onClearPreview: () => void
}

export function OrderForm({
  submitting,
  onSubmit,
  preview,
  previewLoading,
  previewError,
  onPreview,
  onClearPreview,
}: OrderFormProps) {
  const [draft, setDraft] = useState('5')
  const reduced = useReducedMotion()
  const count = Number(draft)
  const invalid = draft === '' || !isValidOrderCount(count)
  const pulse = reduced ? submitPulseReduced : submitPulse
  const countErrorId = useId()

  useEffect(() => {
    onClearPreview()
  }, [draft, onClearPreview])

  const bump = (delta: number) => {
    setDraft((current) => {
      const base = Number(current)
      const next = Math.min(MAX_ORDER_COUNT, Math.max(1, (Number.isFinite(base) ? base : 1) + delta))
      return String(next)
    })
  }

  const applySafer = () => {
    if (!preview || preview.saferCount < 1) return
    setDraft(String(preview.saferCount))
  }

  const onDraftChange = (value: string) => {
    if (value === '' || /^\d+$/.test(value)) setDraft(value)
  }

  return (
    <Card>
      <CardContent sx={{ '&:last-child': { pb: 2.5 } }}>
        <Typography
          variant="h6"
          sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}
        >
          Mandar platos
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, lineHeight: 1.45 }}>
          La cocina elige el plato al azar y repone lo que falte.
        </Typography>

        <Stack spacing={2} sx={{ mt: 2.5 }}>
          <Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'stretch',
                border: 1,
                borderColor: invalid ? 'error.main' : 'divider',
                borderRadius: 2,
                bgcolor: 'action.hover',
                overflow: 'hidden',
              }}
            >
              <IconButton
                aria-label="Quitar uno"
                onClick={() => bump(-1)}
                disabled={submitting || (!invalid && count <= 1)}
                sx={{
                  width: 48,
                  height: 56,
                  borderRadius: 0,
                  color: 'text.primary',
                  '&:hover': { bgcolor: 'action.selected' },
                }}
              >
                <RemoveRoundedIcon />
              </IconButton>
              <InputBase
                type="text"
                value={draft}
                onChange={(event) => onDraftChange(event.target.value)}
                disabled={submitting}
                inputProps={{
                  inputMode: 'numeric',
                  'aria-label': 'Cantidad de platos',
                  'aria-invalid': invalid,
                  'aria-describedby': invalid ? countErrorId : undefined,
                }}
                sx={{
                  flex: 1,
                  '& input': {
                    textAlign: 'center',
                    fontFamily: 'Fraunces, Georgia, serif',
                    fontWeight: 560,
                    fontSize: '2rem',
                    lineHeight: 1.1,
                    fontVariantNumeric: 'tabular-nums',
                    py: 1.25,
                    color: 'text.primary',
                  },
                }}
              />
              <IconButton
                aria-label="Añadir uno"
                onClick={() => bump(1)}
                disabled={submitting || (!invalid && count >= MAX_ORDER_COUNT)}
                sx={{
                  width: 48,
                  height: 56,
                  borderRadius: 0,
                  color: 'text.primary',
                  '&:hover': { bgcolor: 'action.selected' },
                }}
              >
                <AddRoundedIcon />
              </IconButton>
            </Box>
            {invalid ? (
              <Typography
                id={countErrorId}
                variant="caption"
                color="error"
                sx={{ display: 'block', mt: 0.75, textAlign: 'center' }}
              >
                Indica entre 1 y {MAX_ORDER_COUNT} platos.
              </Typography>
            ) : (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mt: 0.75, textAlign: 'center', letterSpacing: '0.02em' }}
              >
                1–{MAX_ORDER_COUNT} platos
              </Typography>
            )}
          </Box>

          <Stack spacing={1.25}>
            <Box
              component={motion.div}
              {...(submitting ? pulse : { animate: { opacity: 1 } })}
            >
              <Button
                size="large"
                fullWidth
                onClick={() => onSubmit(count)}
                disabled={submitting || invalid}
                sx={{ minHeight: 52, fontSize: '1.05rem', fontWeight: 560 }}
              >
                {submitting ? 'Mandando…' : 'Mandar'}
              </Button>
            </Box>
            <Button
              variant="outlined"
              fullWidth
              startIcon={<QueryStatsRoundedIcon />}
              onClick={() => { void onPreview(count) }}
              disabled={submitting || previewLoading || invalid}
              sx={{ minHeight: 44 }}
            >
              {previewLoading ? 'Previendo…' : `Prever ${invalid ? '' : count}`}
            </Button>
          </Stack>
        </Stack>

        {(submitting || previewLoading) && <LinearProgress sx={{ mt: 2 }} />}
        {previewError && (
          <Alert severity="error" sx={{ mt: 2 }}>{previewError}</Alert>
        )}
        {preview && preview.draws > 0 && (
          <BatchPreviewPanel
            preview={preview}
            busy={submitting || previewLoading}
            onUseSafer={applySafer}
          />
        )}
      </CardContent>
    </Card>
  )
}
