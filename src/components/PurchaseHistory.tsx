import { Box, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material'
import type { Purchase } from '../types'

type PurchaseHistoryProps = {
  purchases: Purchase[]
  loading: boolean
  embedded?: boolean
}

export function PurchaseHistory({ purchases, loading, embedded = false }: PurchaseHistoryProps) {
  const latest = [...purchases].reverse().slice(0, 12)

  const body = (
    <>
      <Typography
        variant={embedded ? 'subtitle1' : 'h6'}
        sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}
      >
        Compras
      </Typography>
      {loading ? (
        <Stack spacing={1} sx={{ mt: 1.5 }}>
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} height={36} />)}
        </Stack>
      ) : latest.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
          Aún no hay reposición.
        </Typography>
      ) : (
        <Stack
          spacing={0}
          sx={{ mt: 1.5, maxHeight: 320, overflowY: 'auto', overflowX: 'hidden', minWidth: 0 }}
          divider={<Box sx={{ borderBottom: 1, borderColor: 'divider' }} />}
        >
          {latest.map((purchase, index) => (
            <Box key={`${purchase.at}-${purchase.ingredient}-${index}`} sx={{ py: 1.1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {purchase.ingredient}
                <Typography component="span" variant="body2" color="text.secondary" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                  {purchase.quantity !== purchase.quantityBought
                    ? ` · +${purchase.quantityBought}/${purchase.quantity}`
                    : ` · +${purchase.quantityBought}`}
                </Typography>
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {new Date(purchase.at).toLocaleString()}
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </>
  )

  if (embedded) return <Box sx={{ minWidth: 0 }}>{body}</Box>

  return (
    <Card>
      <CardContent>{body}</CardContent>
    </Card>
  )
}
