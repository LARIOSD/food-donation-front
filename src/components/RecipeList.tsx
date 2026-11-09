import { Box, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material'
import { motion, useReducedMotion } from 'framer-motion'
import {
  listStaggerContainer,
  listStaggerContainerReduced,
  listStaggerItem,
  listStaggerItemReduced,
} from '../motion'
import type { Recipe } from '../types'

type RecipeListProps = {
  recipes: Recipe[]
  loading: boolean
  embedded?: boolean
}

export function RecipeList({ recipes, loading, embedded = false }: RecipeListProps) {
  const reduced = useReducedMotion()
  const container = reduced ? listStaggerContainerReduced : listStaggerContainer
  const item = reduced ? listStaggerItemReduced : listStaggerItem

  const body = (
    <>
      <Typography
        variant={embedded ? 'subtitle1' : 'h6'}
        sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}
      >
        Carta
      </Typography>
      {loading ? (
        <Stack spacing={1} sx={{ mt: 1.5 }}>
          {Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} height={36} />)}
        </Stack>
      ) : recipes.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          La carta aún no tiene platos.
        </Typography>
      ) : (
        <Stack
          component={motion.div}
          variants={container}
          initial="hidden"
          animate="show"
          spacing={0}
          sx={{ mt: 1.5 }}
          divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}
        >
          {recipes.map((recipe) => (
            <Box component={motion.div} variants={item} key={recipe.id} sx={{ py: 1.25 }}>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {recipe.name}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                {recipe.items.map((entry) => `${entry.ingredient} ×${entry.quantity}`).join(' · ')}
              </Typography>
            </Box>
          ))}
        </Stack>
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
