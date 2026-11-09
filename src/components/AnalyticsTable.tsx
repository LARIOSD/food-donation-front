import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import { formatCycle, formatPeriod } from '../analyticsLabels'
import type { AnalyticsBucket } from '../types'

type AnalyticsTableProps = {
  buckets: AnalyticsBucket[]
  granularity: 'hour' | 'day'
}

export function AnalyticsTable({ buckets, granularity }: AnalyticsTableProps) {
  return (
    <Accordion disableGutters elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 1.5, '&:before': { display: 'none' } }}>
      <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
        <Typography variant="subtitle2" sx={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 }}>
          Detalle por período
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ pt: 0 }}>
        {buckets.length === 0 ? (
          <Typography variant="body2" color="text.secondary">Sin filas para mostrar.</Typography>
        ) : (
          <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 320 }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={stickyFirstColumn}>Período</TableCell>
                  <TableCell align="right">Pedidos</TableCell>
                  <TableCell align="right">Servidos</TableCell>
                  <TableCell align="right">Pendientes</TableCell>
                  <TableCell align="right">No se pudo</TableCell>
                  <TableCell align="right">Compras</TableCell>
                  <TableCell align="right">Tiempo medio</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {buckets.map((bucket) => (
                  <TableRow key={bucket.period}>
                    <TableCell sx={stickyFirstColumn}>{formatPeriod(bucket.period, granularity)}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{bucket.orders}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{bucket.delivered}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{bucket.pending}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{bucket.failed}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{bucket.purchaseCount}</TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums' }}>{formatCycle(bucket.avgCycleMs)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </AccordionDetails>
    </Accordion>
  )
}

const stickyFirstColumn = {
  position: 'sticky',
  left: 0,
  bgcolor: 'background.paper',
  zIndex: 1,
} as const
