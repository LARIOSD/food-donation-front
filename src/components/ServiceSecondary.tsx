import { useState } from 'react'
import { Box, Card, CardContent, Stack, Tab, Tabs } from '@mui/material'
import { AnalyticsPanel } from './AnalyticsPanel'
import { DayAccount } from './DayAccount'
import { InventoryGrid } from './InventoryGrid'
import { JourneyReportPanel } from './JourneyReportPanel'
import { OrderHistory } from './OrderHistory'
import { PurchaseHistory } from './PurchaseHistory'
import { RecipeList } from './RecipeList'
import type { Order, Purchase, Recipe } from '../types'

type ServiceSecondaryTab = 'cierre' | 'informe' | 'analitica' | 'mise' | 'historial'

type ServiceSecondaryProps = {
  orders: Order[]
  recipes: Recipe[]
  inventory: Record<string, number>
  purchases: Purchase[]
  recipesById: Record<string, Recipe>
  loading: boolean
  onOpenOrder: (orderId: string) => void
  reportText: string | null
  reportLoading: boolean
  reportError: string | null
  onReport: () => void
}

export function ServiceSecondary({
  orders,
  recipes,
  inventory,
  purchases,
  recipesById,
  loading,
  onOpenOrder,
  reportText,
  reportLoading,
  reportError,
  onReport,
}: ServiceSecondaryProps) {
  const [tab, setTab] = useState<ServiceSecondaryTab>('cierre')

  return (
    <Card>
      <CardContent sx={{ pb: 2, '&:last-child': { pb: 2 } }}>
        <Tabs
          value={tab}
          onChange={(_, value: ServiceSecondaryTab) => setTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Zona secundaria del servicio"
        >
          <Tab label="Cierre" value="cierre" />
          <Tab label="Informe" value="informe" />
          <Tab label="Analítica" value="analitica" />
          <Tab label="Mise en place" value="mise" />
          <Tab label="Historial" value="historial" />
        </Tabs>

        <Box sx={{ mt: 2 }} role="tabpanel">
          {tab === 'cierre' && (
            <DayAccount
              orders={orders}
              recipes={recipes}
              inventory={inventory}
              loading={loading}
              embedded
            />
          )}
          {tab === 'informe' && (
            <JourneyReportPanel
              orders={orders}
              loading={loading}
              reportText={reportText}
              reportLoading={reportLoading}
              reportError={reportError}
              onReport={onReport}
            />
          )}
          {tab === 'analitica' && <AnalyticsPanel active={tab === 'analitica'} />}
          {tab === 'mise' && (
            <Stack spacing={2}>
              <InventoryGrid inventory={inventory} loading={loading} embedded />
              <RecipeList recipes={recipes} loading={loading} embedded />
            </Stack>
          )}
          {tab === 'historial' && (
            <Box
              sx={{
                display: 'grid',
                gap: 2,
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
              }}
            >
              <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                <OrderHistory
                  orders={orders}
                  recipesById={recipesById}
                  loading={loading}
                  onOpen={onOpenOrder}
                  embedded
                />
              </Box>
              <Box sx={{ minWidth: 0, overflow: 'hidden' }}>
                <PurchaseHistory purchases={purchases} loading={loading} embedded />
              </Box>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  )
}
