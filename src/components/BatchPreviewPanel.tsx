import type { ReactNode } from 'react'
import { Box, Button, Chip, Stack, Typography } from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'
import { easeOut } from '../motion'
import { statusInk } from '../statusVisual'
import { useThemeMode } from '../themeMode'
import type { BatchPreview } from '../types'

type BatchPreviewPanelProps = {
  preview: BatchPreview
  busy: boolean
  onUseSafer: () => void
}

export function BatchPreviewPanel({ preview, busy, onUseSafer }: BatchPreviewPanelProps) {
  const { mode } = useThemeMode()
  const reduced = useReducedMotion()
  const coveragePct = preview.draws > 0
    ? Math.round((preview.coveredDraws / preview.draws) * 100)
    : 0
  const coverageOk = preview.coveredDraws >= 80
  const coverageInk = statusInk(coverageOk ? 'delivered' : 'failed', mode)
  const saferInk = statusInk('queued', mode)
  const failedInk = statusInk('failed', mode)
  const deliveredInk = statusInk('delivered', mode)
  const preparingInk = statusInk('preparing', mode)
  const showSafer = preview.saferCount > 0 && preview.saferCount !== preview.count
  const showRisk = preview.marketRiskDraws > 0 || preview.marketDenied.length > 0
  const showUnknown = !preview.hasMarketEvidence && preview.marketUnknownDraws > 0
  const showPartial = preview.marketPartial.length > 0

  return (
    <Box
      component={motion.div}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.12 : 0.28, ease: easeOut }}
      sx={{
        mt: 2,
        p: 1.75,
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.default',
      }}
    >
      <Stack spacing={1.75}>
        <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap>
          <Typography
            variant="subtitle1"
            sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560, lineHeight: 1.2 }}
          >
            Para {preview.count} platos
          </Typography>
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              px: 1,
              py: 0.35,
              borderRadius: 1,
              bgcolor: coverageInk.surface,
              color: coverageInk.ink,
            }}
          >
            <Typography
              variant="caption"
              sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'inherit' }}
            >
              {preview.coveredDraws}/{preview.draws} sin plaza
            </Typography>
          </Box>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 1,
          }}
        >
          <MetricTile
            label="Cobertura sin plaza"
            value={`${coveragePct}%`}
            detail={`${preview.coveredDraws} de ${preview.draws} sorteos`}
            ink={coverageInk.ink}
            surface={coverageInk.surface}
          />
          <MetricTile
            label="Lote usable"
            value={holgadaValue(preview)}
            detail={saferDetail(preview, showSafer)}
            ink={saferInk.ink}
            surface={saferInk.surface}
            action={showSafer ? (
              <Button size="small" onClick={onUseSafer} disabled={busy} sx={{ mt: 0.75, alignSelf: 'flex-start' }}>
                Usar
              </Button>
            ) : undefined}
          />
        </Box>

        {(showRisk || showUnknown || showPartial) && (
          <Stack spacing={1}>
            {showRisk && (
              <Box
                sx={{
                  px: 1.25,
                  py: 1,
                  borderRadius: 1.5,
                  bgcolor: failedInk.surface,
                  color: failedInk.ink,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'inherit', display: 'block' }}>
                  Riesgo de plaza
                </Typography>
                <Typography variant="body2" sx={{ color: 'inherit', mt: 0.25 }}>
                  {preview.marketRiskDraws > 0
                    ? `${preview.marketRiskDraws} de ${preview.draws} sorteos chocan con `
                    : 'Ya falló con '}
                  {preview.marketDenied.join(', ') || 'un ingrediente negado'}
                </Typography>
              </Box>
            )}
            {showUnknown && (
              <Box
                sx={{
                  px: 1.25,
                  py: 1,
                  borderRadius: 1.5,
                  bgcolor: preparingInk.surface,
                  color: preparingInk.ink,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'inherit', display: 'block' }}>
                  Plaza desconocida
                </Typography>
                <Typography variant="body2" sx={{ color: 'inherit', mt: 0.25 }}>
                  {preview.marketUnknownDraws} sorteos cortos sin evidencia de la plaza. No hay probabilidad inventada.
                </Typography>
              </Box>
            )}
            {showPartial && (
              <Box
                sx={{
                  px: 1.25,
                  py: 1,
                  borderRadius: 1.5,
                  bgcolor: preparingInk.surface,
                  color: preparingInk.ink,
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'inherit', display: 'block' }}>
                  Plaza de a poco
                </Typography>
                <Typography variant="body2" sx={{ color: 'inherit', mt: 0.25 }}>
                  {preview.marketPartial
                    .map((row) => `${row.ingredient} ${row.bought}/${row.requests}`)
                    .join(' · ')}
                </Typography>
              </Box>
            )}
          </Stack>
        )}

        {preview.bottleneck && (
          <Box
            sx={{
              px: 1.25,
              py: 1,
              borderRadius: 1.5,
              bgcolor: failedInk.surface,
              color: failedInk.ink,
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 600, color: 'inherit', display: 'block' }}>
              Cuello de botella
            </Typography>
            <Typography variant="body2" sx={{ color: 'inherit', mt: 0.25 }}>
              {preview.bottleneck.ingredient}
              {' · '}
              faltó en {preview.bottleneck.drawsOver} de {preview.draws} sorteos
            </Typography>
          </Box>
        )}

        {(preview.fitting.length > 0 || preview.short.length > 0) && (
          <Stack spacing={1}>
            {preview.fitting.length > 0 && (
              <Stack spacing={0.75}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Cabe 1 ahora
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {preview.fitting.map((recipe) => (
                    <Chip
                      key={recipe.id}
                      label={recipe.name}
                      size="small"
                      sx={{
                        bgcolor: deliveredInk.surface,
                        color: deliveredInk.ink,
                        fontWeight: 500,
                        borderRadius: 1,
                        '& .MuiChip-label': { px: 1 },
                      }}
                    />
                  ))}
                </Stack>
              </Stack>
            )}
            {preview.short.length > 0 && (
              <Stack spacing={0.75}>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
                  No cabe ni 1
                </Typography>
                <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                  {preview.short.map((recipe) => (
                    <Chip
                      key={recipe.id}
                      label={recipe.name}
                      size="small"
                      sx={{
                        bgcolor: failedInk.surface,
                        color: failedInk.ink,
                        fontWeight: 500,
                        borderRadius: 1,
                        '& .MuiChip-label': { px: 1 },
                      }}
                    />
                  ))}
                </Stack>
              </Stack>
            )}
            <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.45 }}>
              El lote sigue sorteando las recetas al azar; que una quepa sola no salva la cobertura del menú.
            </Typography>
          </Stack>
        )}

        <Box
          sx={{
            p: 1.25,
            borderRadius: 1.5,
            border: 1,
            borderColor: 'divider',
            bgcolor: 'action.hover',
          }}
        >
          <Typography variant="body2" sx={{ lineHeight: 1.55 }}>
            {preview.text}
          </Typography>
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.45 }}>
          Cobertura sin plaza con el stock de ahora. El riesgo de plaza usa fallos y compras reales; sin evidencia no se inventa una probabilidad.
        </Typography>
      </Stack>
    </Box>
  )
}

function holgadaValue(preview: BatchPreview): string {
  if (preview.saferCount > 0) return String(preview.saferCount)
  if (preview.bestEffort) return String(preview.bestEffort.count)
  return '—'
}

function saferDetail(preview: BatchPreview, showSafer: boolean): string {
  if (showSafer) return 'Al menos 80 de 100 sin plaza'
  if (preview.saferCount > 0) return 'Con este lote'
  if (preview.bestEffort) {
    return `Mejor: ${preview.bestEffort.count} · ${preview.bestEffort.coveredDraws}/${preview.draws}`
  }
  return 'Ningún tamaño llega a 80'
}

type MetricTileProps = {
  label: string
  value: string
  detail: string
  ink: string
  surface: string
  action?: ReactNode
}

function MetricTile({ label, value, detail, ink, surface, action }: MetricTileProps) {
  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: 1.5,
        bgcolor: surface,
        color: ink,
        display: 'flex',
        flexDirection: 'column',
        minHeight: 88,
      }}
    >
      <Typography variant="caption" sx={{ fontWeight: 500, color: 'inherit', opacity: 0.85 }}>
        {label}
      </Typography>
      <Typography
        sx={{
          mt: 0.5,
          fontFamily: 'Fraunces, Georgia, serif',
          fontWeight: 560,
          fontSize: '1.5rem',
          lineHeight: 1.1,
          fontVariantNumeric: 'tabular-nums',
          color: 'inherit',
        }}
      >
        {value}
      </Typography>
      <Typography variant="caption" sx={{ mt: 0.35, color: 'inherit', opacity: 0.8 }}>
        {detail}
      </Typography>
      {action}
    </Box>
  )
}
