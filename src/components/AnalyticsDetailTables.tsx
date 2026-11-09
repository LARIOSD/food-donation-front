import type { ReactNode } from 'react'
import {
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import type { AnalyticsIngredient, AnalyticsRecipe } from '../types'

type AnalyticsDetailTablesProps = {
  ingredients: AnalyticsIngredient[]
  recipes: AnalyticsRecipe[]
}

export function AnalyticsDetailTables({ ingredients, recipes }: AnalyticsDetailTablesProps) {
  const activeIngredients = ingredients.filter((row) => (
    row.consumed > 0 || row.purchaseCount > 0 || row.failedOrders > 0
  ))

  return (
    <Stack spacing={2} direction={{ xs: 'column', md: 'row' }} alignItems="stretch">
      <BoxSection title="Ingredientes">
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 280 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={stickyFirstColumn}>Ingrediente</TableCell>
                <TableCell align="right">Consumo</TableCell>
                <TableCell align="right">Compras</TableCell>
                <TableCell align="right">Fallos</TableCell>
                <TableCell align="right">Stock ahora</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {activeIngredients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5}>
                    <Typography variant="body2" color="text.secondary">Sin movimiento en el rango.</Typography>
                  </TableCell>
                </TableRow>
              ) : activeIngredients.map((row) => (
                <TableRow key={row.ingredient}>
                  <TableCell sx={stickyFirstColumn}>{row.ingredient}</TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.consumed}</TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.purchaseCount}</TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.failedOrders}</TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.stockNow}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </BoxSection>

      <BoxSection title="Recetas">
        <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 280 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={stickyFirstColumn}>Receta</TableCell>
                <TableCell align="right">Pedidos</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {recipes.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={2}>
                    <Typography variant="body2" color="text.secondary">Sin pedidos en el rango.</Typography>
                  </TableCell>
                </TableRow>
              ) : recipes.map((row) => (
                <TableRow key={row.recipeId}>
                  <TableCell sx={stickyFirstColumn}>{row.name}</TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{row.orders}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </BoxSection>
    </Stack>
  )
}

function BoxSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack spacing={1} sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="subtitle2" sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}>
        {title}
      </Typography>
      {children}
    </Stack>
  )
}

const stickyFirstColumn = {
  position: 'sticky',
  left: 0,
  bgcolor: 'background.paper',
  zIndex: 1,
} as const

