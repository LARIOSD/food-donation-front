import { Box, Card, CardContent, Grid2 as Grid, Skeleton, Typography } from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'
import { PANTRY_LABEL } from '../labels'
import {
  listStaggerContainer,
  listStaggerContainerReduced,
  listStaggerItem,
  listStaggerItemReduced,
} from '../motion'

type InventoryGridProps = {
  inventory: Record<string, number>
  loading: boolean
  embedded?: boolean
}

export function InventoryGrid({ inventory, loading, embedded = false }: InventoryGridProps) {
  const entries = Object.entries(inventory)
  const reduced = useReducedMotion()
  const container = reduced ? listStaggerContainerReduced : listStaggerContainer
  const item = reduced ? listStaggerItemReduced : listStaggerItem

  const body = (
    <>
      <Typography
        variant={embedded ? 'subtitle1' : 'h6'}
        sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}
      >
        {PANTRY_LABEL}
      </Typography>
      {loading ? (
        <Grid container spacing={1.5} sx={{ mt: 1.5 }}>
          {Array.from({ length: 10 }).map((_, index) => (
            <Grid key={index} size={{ xs: 6, sm: 4, md: 2 }}>
              <Skeleton variant="rounded" height={56} />
            </Grid>
          ))}
        </Grid>
      ) : entries.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          La despensa aún no tiene nada.
        </Typography>
      ) : (
        <Box
          component={motion.div}
          variants={container}
          initial="hidden"
          animate="show"
          sx={{ mt: 1.5 }}
        >
          <Grid container spacing={1.5}>
            {entries.map(([ingredient, quantity]) => (
              <Grid key={ingredient} size={{ xs: 6, sm: 4, md: embedded ? 3 : 2 }}>
                <Box
                  component={motion.div}
                  variants={item}
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    borderRadius: 1.5,
                    px: 1.25,
                    py: 1.1,
                    bgcolor: 'background.paper',
                  }}
                >
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {ingredient}
                  </Typography>
                  <Typography
                    sx={{
                      fontFamily: 'Outfit, system-ui, sans-serif',
                      fontWeight: 500,
                      fontSize: '1.25rem',
                      fontVariantNumeric: 'tabular-nums',
                      mt: 0.25,
                      lineHeight: 1.3,
                    }}
                  >
                    {quantity}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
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
