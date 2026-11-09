import { AppBar, Box, IconButton, Skeleton, Toolbar, Tooltip, Typography } from '@mui/material'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded'
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded'
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded'
import { counterCross } from '../motion'
import { ORDER_STATUS_LABEL } from '../labels'
import { statusInk } from '../statusVisual'
import { ORDER_STATUSES, type OrderStatus } from '../types'
import { useThemeMode } from '../themeMode'

type DashboardHeaderProps = {
  refreshing: boolean
  onRefresh: () => void
  counts: Record<OrderStatus, number>
  loading: boolean
}

export function DashboardHeader({ refreshing, onRefresh, counts, loading }: DashboardHeaderProps) {
  const { mode, toggleMode } = useThemeMode()
  const reduced = useReducedMotion()
  const livePreparing = !loading && counts.preparing > 0

  return (
    <AppBar
      elevation={0}
      position="sticky"
      sx={{
        bgcolor: 'background.paper',
        color: 'text.primary',
        borderBottom: 1,
        borderColor: 'divider',
        backgroundImage: 'none',
        zIndex: (theme) => theme.zIndex.appBar,
      }}
    >
      <Toolbar
        sx={{
          flexWrap: 'wrap',
          gap: { xs: 1.25, md: 1.75 },
          py: { xs: 1.1, md: 1 },
          px: { xs: 1.5, md: 2 },
          minHeight: { xs: 'auto', md: 68 },
          alignItems: 'center',
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontFamily: 'Fraunces, Georgia, serif',
            fontWeight: 560,
            letterSpacing: '-0.02em',
            fontSize: { xs: '1.35rem', md: '1.5rem' },
            lineHeight: 1.1,
            flexShrink: 0,
          }}
        >
          Comedor
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(4, minmax(0, 1fr))', md: 'repeat(4, auto)' },
            flex: 1,
            minWidth: 0,
            gap: { xs: 0.75, sm: 1, md: 1.25 },
            order: { xs: 3, md: 0 },
            flexBasis: { xs: '100%', md: 'auto' },
            width: { xs: '100%', md: 'auto' },
          }}
        >
          {ORDER_STATUSES.map((status) => {
            const ink = statusInk(status, mode)
            return (
              <Box
                key={status}
                sx={{
                  minWidth: { md: 108 },
                  display: 'flex',
                  alignItems: 'stretch',
                  gap: 0.85,
                  px: { xs: 0.75, md: 1.15 },
                  py: { xs: 0.65, md: 0.7 },
                  borderRadius: 1.5,
                  bgcolor: ink.surface,
                  color: ink.ink,
                }}
              >
                <Box
                  sx={{
                    width: 2,
                    alignSelf: 'stretch',
                    borderRadius: 0.5,
                    bgcolor: ink.ink,
                    flexShrink: 0,
                  }}
                />
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    variant="caption"
                    sx={{
                      display: 'block',
                      lineHeight: 1.15,
                      whiteSpace: { xs: 'normal', md: 'nowrap' },
                      overflow: 'hidden',
                      textOverflow: { md: 'ellipsis' },
                      color: 'inherit',
                      opacity: 0.88,
                      fontSize: { xs: '0.65rem', sm: '0.72rem' },
                    }}
                  >
                    {ORDER_STATUS_LABEL[status]}
                  </Typography>
                  {loading ? (
                    <Skeleton width={24} height={24} sx={{ mt: 0.2, bgcolor: ink.ink, opacity: 0.2 }} />
                  ) : (
                    <Box sx={{ position: 'relative', height: { xs: 24, md: 26 }, mt: 0.15, overflow: 'hidden' }}>
                      <AnimatePresence mode="wait" initial={false}>
                        <Typography
                          component={motion.span}
                          key={`${status}-${counts[status]}`}
                          {...(reduced
                            ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.12 } }
                            : counterCross)}
                          variant="h6"
                          sx={{
                            fontFamily: 'Outfit, system-ui, sans-serif',
                            fontWeight: 500,
                            fontVariantNumeric: 'tabular-nums',
                            lineHeight: 1.15,
                            display: 'block',
                            color: 'inherit',
                            fontSize: { xs: '1.05rem', md: '1.2rem' },
                          }}
                        >
                          {counts[status]}
                        </Typography>
                      </AnimatePresence>
                    </Box>
                  )}
                  {status === 'preparing' && livePreparing && (
                    <Box aria-hidden sx={{ height: '2px', width: 18, borderRadius: '1px', bgcolor: ink.ink, mt: 0.35 }} />
                  )}
                </Box>
              </Box>
            )
          })}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', ml: 'auto', gap: 0.25 }}>
          <Tooltip title={mode === 'dark' ? 'Cambiar a claro' : 'Cambiar a oscuro'}>
            <IconButton onClick={toggleMode} color="primary" aria-label="Cambiar tema" aria-pressed={mode === 'dark'}>
              {mode === 'dark' ? <LightModeRoundedIcon fontSize="small" /> : <DarkModeRoundedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Actualizar">
            <span>
              <IconButton onClick={onRefresh} color="primary" aria-label="Actualizar" aria-busy={refreshing} disabled={refreshing}>
                <RefreshRoundedIcon
                  fontSize="small"
                  sx={refreshing
                    ? { animation: 'spin 0.7s linear infinite', '@keyframes spin': { to: { transform: 'rotate(360deg)' } } }
                    : undefined}
                />
              </IconButton>
            </span>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>
  )
}
