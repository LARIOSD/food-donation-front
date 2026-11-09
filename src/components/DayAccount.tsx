import { useMemo, type ReactNode } from 'react'
import {
  Box,
  Card,
  CardContent,
  Grid2 as Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { PANTRY_LABEL } from '../labels'
import { statusInk } from '../statusVisual'
import { useThemeMode } from '../themeMode'
import type { Order, Recipe } from '../types'
import { StatusCountBadge } from './StatusCountBadge'

type DayAccountProps = {
  orders: Order[]
  recipes: Recipe[]
  inventory: Record<string, number>
  loading: boolean
  embedded?: boolean
}

type PlateCount = {
  id: string
  name: string
  delivered: number
  failed: number
}

export function DayAccount({
  orders,
  recipes,
  inventory,
  loading,
  embedded = false,
}: DayAccountProps) {
  const { mode } = useThemeMode()
  const deliveredInk = statusInk('delivered', mode)
  const failedInk = statusInk('failed', mode)

  const plates = useMemo<PlateCount[]>(() => {
    return recipes.map((recipe) => ({
      id: recipe.id,
      name: recipe.name,
      delivered: orders.filter((order) => order.recipeId === recipe.id && order.status === 'delivered').length,
      failed: orders.filter((order) => order.recipeId === recipe.id && order.status === 'failed').length,
    }))
  }, [orders, recipes])

  const deliveredTotal = useMemo(
    () => orders.filter((order) => order.status === 'delivered').length,
    [orders],
  )
  const failedTotal = useMemo(
    () => orders.filter((order) => order.status === 'failed').length,
    [orders],
  )

  const stock = useMemo(() => Object.entries(inventory), [inventory])
  const plateMax = Math.max(1, ...plates.map((plate) => plate.delivered + plate.failed))
  const stockMax = Math.max(1, ...stock.map(([, quantity]) => quantity))
  const anyPlate = plates.some((plate) => plate.delivered + plate.failed > 0)

  const body = (
    <>
      {!embedded && (
        <Typography
          variant="h6"
          sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}
        >
          Cuenta del día
        </Typography>
      )}
      {loading ? (
        <Stack spacing={1} sx={{ mt: embedded ? 0 : 2 }}>
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} height={28} />)}
        </Stack>
      ) : (
        <Grid container spacing={3} sx={{ mt: embedded ? 0 : 0.5 }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary">Platos</Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 0.75, mb: 1.25 }} flexWrap="wrap" useFlexGap>
              <StatusCountBadge status="delivered" count={deliveredTotal} mode={mode} compact />
              <StatusCountBadge status="failed" count={failedTotal} mode={mode} compact />
            </Stack>
            {!anyPlate ? (
              <Typography variant="body2" color="text.secondary">Aún no sale ningún plato.</Typography>
            ) : (
              <Stack spacing={1.25}>
                {plates.map((plate) => (
                  <BarRow key={plate.id} label={plate.name} detail={`${plate.delivered} · ${plate.failed}`}>
                    <Box sx={{ width: `${(plate.delivered / plateMax) * 100}%`, bgcolor: deliveredInk.ink }} />
                    <Box sx={{ width: `${(plate.failed / plateMax) * 100}%`, bgcolor: failedInk.ink }} />
                  </BarRow>
                ))}
              </Stack>
            )}
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{PANTRY_LABEL}</Typography>
            {stock.length === 0 ? (
              <Typography variant="body2" color="text.secondary">La despensa aún no tiene nada.</Typography>
            ) : (
              <Stack spacing={1.25}>
                {stock.map(([ingredient, quantity]) => (
                  <BarRow key={ingredient} label={ingredient} detail={String(quantity)}>
                    <Box sx={{ width: `${(quantity / stockMax) * 100}%`, bgcolor: 'text.primary', opacity: 0.35 }} />
                  </BarRow>
                ))}
              </Stack>
            )}
          </Grid>
        </Grid>
      )}
    </>
  )

  if (embedded) return <Box>{body}</Box>

  return (
    <Card>
      <CardContent>{body}</CardContent>
    </Card>
  )
}

type BarRowProps = {
  label: string
  detail: string
  children: ReactNode
}

function BarRow({ label, detail, children }: BarRowProps) {
  return (
    <Stack spacing={0.25}>
      <Stack direction="row" justifyContent="space-between" spacing={1}>
        <Typography variant="body2">{label}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
          {detail}
        </Typography>
      </Stack>
      <Box sx={{ display: 'flex', height: 4, borderRadius: 0.5, overflow: 'hidden', bgcolor: 'action.hover' }}>
        {children}
      </Box>
    </Stack>
  )
}
