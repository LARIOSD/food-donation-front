import { useCallback, useMemo, useState } from 'react'
import { Alert, Box, Button, Container, Snackbar } from '@mui/material'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { AssistantChat } from '../components/AssistantChat'
import { DashboardHeader } from '../components/DashboardHeader'
import { OrderForm } from '../components/OrderForm'
import { OrderTimelineDialog } from '../components/OrderTimelineDialog'
import { PreparingOrders } from '../components/PreparingOrders'
import { ServiceSecondary } from '../components/ServiceSecondary'
import { useAssistantChat } from '../hooks/useAssistantChat'
import { useBatchPreview } from '../hooks/useBatchPreview'
import { useDonationDashboard } from '../hooks/useDonationDashboard'
import { useJourneyReport } from '../hooks/useJourneyReport'
import { useOrderEvents } from '../hooks/useOrderEvents'
import {
  pageContainerReducedVariants,
  pageContainerVariants,
  pageItemReducedVariants,
  pageItemVariants,
  toastMotion,
  toastMotionReduced,
} from '../motion'
import type { Order, Recipe } from '../types'

export function DonationPage() {
  const dashboard = useDonationDashboard()
  const { addOrders } = dashboard
  const [openOrderId, setOpenOrderId] = useState<string | null>(null)
  const timeline = useOrderEvents(openOrderId)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const reduced = useReducedMotion()

  const onAssistantOrders = useCallback((created: Order[]) => {
    if (created.length === 0) return
    addOrders(created)
    setToast({ type: 'success', message: `Salieron ${created.length} platos confirmados.` })
  }, [addOrders])

  const assistant = useAssistantChat(onAssistantOrders)
  const batchPreview = useBatchPreview()
  const journeyReport = useJourneyReport()

  const recipesById = useMemo(() => {
    const map: Record<string, Recipe> = {}
    for (const recipe of dashboard.recipes) map[recipe.id] = recipe
    return map
  }, [dashboard.recipes])

  const counts = useMemo(() => ({
    queued: dashboard.orders.filter((order) => order.status === 'queued').length,
    preparing: dashboard.orders.filter((order) => order.status === 'preparing').length,
    delivered: dashboard.orders.filter((order) => order.status === 'delivered').length,
    failed: dashboard.orders.filter((order) => order.status === 'failed').length,
  }), [dashboard.orders])

  const submit = async (count: number) => {
    const result = await dashboard.createOrders(count)
    if (!result.ok) {
      setToast({ type: 'error', message: result.error })
      return
    }
    setToast({ type: 'success', message: `Salieron ${result.created.length} platos.` })
  }

  const containerVariants = reduced ? pageContainerReducedVariants : pageContainerVariants
  const itemVariants = reduced ? pageItemReducedVariants : pageItemVariants
  const toastVariants = reduced ? toastMotionReduced : toastMotion

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <DashboardHeader
        refreshing={dashboard.refreshing}
        onRefresh={() => { void dashboard.reload() }}
        counts={counts}
        loading={dashboard.loading}
      />
      <Container
        component={motion.div}
        variants={containerVariants}
        initial="hidden"
        animate="show"
        sx={{ py: { xs: 2.5, md: 3 }, maxWidth: { lg: 1200 } }}
      >
        {dashboard.error && (
          <Box component={motion.div} variants={itemVariants} sx={{ mb: 2 }}>
            <Alert
              severity={dashboard.error.startsWith('No se actualizó:') ? 'warning' : 'error'}
              action={(
                <Button color="inherit" size="small" onClick={() => { void dashboard.reload() }} disabled={dashboard.refreshing}>
                  Reintentar
                </Button>
              )}
            >
              {dashboard.error}
            </Alert>
          </Box>
        )}

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1.65fr) minmax(280px, 0.9fr)' },
            gap: 2,
            alignItems: 'start',
          }}
        >
          <Box
            component={motion.div}
            variants={itemVariants}
            sx={{
              order: { xs: 2, md: 0 },
              gridColumn: { md: '1' },
              gridRow: { md: '1' },
              minHeight: { xs: 0, md: 460 },
              maxHeight: { md: 'min(640px, calc(100vh - 160px))' },
              height: { md: '100%' },
              minWidth: 0,
              overflow: 'hidden',
              alignSelf: 'stretch',
            }}
          >
            <PreparingOrders
              orders={dashboard.orders}
              recipesById={recipesById}
              loading={dashboard.loading}
              onOpen={setOpenOrderId}
            />
          </Box>

          <Box
            component={motion.div}
            variants={itemVariants}
            sx={{
              order: { xs: 1, md: 0 },
              gridColumn: { md: '2' },
              gridRow: { md: '1' },
            }}
          >
            <OrderForm
              submitting={dashboard.submitting}
              onSubmit={(count) => { void submit(count) }}
              preview={batchPreview.preview}
              previewLoading={batchPreview.loading}
              previewError={batchPreview.error}
              onPreview={(count) => { void batchPreview.run(count) }}
              onClearPreview={batchPreview.clear}
            />
          </Box>

          <Box
            component={motion.div}
            variants={itemVariants}
            sx={{ gridColumn: '1 / -1', order: { xs: 3, md: 0 } }}
          >
            <ServiceSecondary
              orders={dashboard.orders}
              recipes={dashboard.recipes}
              inventory={dashboard.inventory}
              purchases={dashboard.purchases}
              recipesById={recipesById}
              loading={dashboard.loading}
              onOpenOrder={setOpenOrderId}
              reportText={journeyReport.text}
              reportLoading={journeyReport.loading}
              reportError={journeyReport.error}
              onReport={() => { void journeyReport.run() }}
            />
          </Box>
        </Box>
      </Container>
      <AssistantChat
        messages={assistant.messages}
        pendingAction={assistant.pendingAction}
        sending={assistant.sending}
        confirming={assistant.confirming}
        error={assistant.error}
        available={assistant.available}
        onSend={(text) => { void assistant.send(text) }}
        onConfirm={() => { void assistant.confirm() }}
        onClear={assistant.clear}
      />
      <OrderTimelineDialog
        open={openOrderId !== null}
        events={timeline.events}
        loading={timeline.loading}
        error={timeline.error}
        onRetry={timeline.retry}
        onClose={() => setOpenOrderId(null)}
      />
      <Snackbar
        open={toast !== null}
        autoHideDuration={toast?.type === 'error' ? null : 2500}
        onClose={(_, reason) => {
          if (toast?.type === 'error' && reason === 'clickaway') return
          setToast(null)
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        TransitionProps={{ timeout: 0 }}
      >
        <Box>
          <AnimatePresence mode="wait">
            {toast && (
              <Alert
                component={motion.div}
                key={toast.message}
                {...toastVariants}
                severity={toast.type}
                variant="filled"
                sx={{ width: '100%' }}
                onClose={() => setToast(null)}
              >
                {toast.message}
              </Alert>
            )}
          </AnimatePresence>
        </Box>
      </Snackbar>
    </Box>
  )
}
