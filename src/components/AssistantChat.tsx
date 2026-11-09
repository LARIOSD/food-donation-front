import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import ChatIcon from '@mui/icons-material/Chat'
import CloseIcon from '@mui/icons-material/Close'
import {
  Alert,
  Badge,
  Box,
  Button,
  Chip,
  Fab,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { assistantExpandTransition } from '../motion'
import { useThemeMode } from '../themeMode'
import type { ChatMessage } from '../types'
import { ChatMarkdown } from './ChatMarkdown'

type AssistantChatProps = {
  messages: ChatMessage[]
  pendingAction: { count: number } | null
  sending: boolean
  confirming: boolean
  error: string | null
  available: boolean
  onSend: (text: string) => void
  onConfirm: () => void
  onClear: () => void
}

const SUGGESTIONS = [
  'Cómo va la jornada',
  'Qué hay en la bodega',
  'Qué recetas caben',
  '¿Cuántos platos puedo pedir con el stock y la plaza?',
  'Qué se compró hoy',
  'Saca 5 platos',
] as const

export function AssistantChat({
  messages,
  pendingAction,
  sending,
  confirming,
  error,
  available,
  onSend,
  onConfirm,
  onClear,
}: AssistantChatProps) {
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  const listRef = useRef<HTMLDivElement>(null)
  const { mode } = useThemeMode()
  const reduced = useReducedMotion()
  const busy = sending || confirming
  const needsAttention = pendingAction !== null || error !== null
  const confirmSurface = mode === 'dark' ? '#2A211C' : '#F8E6D8'
  const confirmInk = mode === 'dark' ? '#E8A06A' : '#C45C26'
  const showSuggestions = messages.length === 0 && pendingAction === null

  useEffect(() => {
    if (!open || !listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, open, pendingAction, error])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text || busy) return
    setDraft('')
    onSend(text)
  }

  const onDraftKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    event.preventDefault()
    const text = draft.trim()
    if (!text || busy || !available) return
    setDraft('')
    onSend(text)
  }

  const sendSuggestion = (text: string) => {
    if (busy || !available) return
    onSend(text)
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        right: { xs: 16, md: 24 },
        bottom: { xs: 16, md: 24 },
        zIndex: (theme) => theme.zIndex.snackbar + 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 1.5,
      }}
    >
      <AnimatePresence>
        {open && (
          <Paper
            component={motion.div}
            key="assistant-panel"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
            transition={assistantExpandTransition}
            elevation={8}
            sx={{
              width: { xs: 'min(100vw - 32px, 380px)', sm: 380 },
              maxHeight: 'min(560px, calc(100vh - 120px))',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              border: 1,
              borderColor: 'divider',
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                px: 1.75,
                py: 1.25,
                borderBottom: 1,
                borderColor: 'divider',
                bgcolor: 'background.paper',
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontFamily: 'Fraunces, Georgia, serif',
                  fontWeight: 560,
                  fontSize: '1.05rem',
                }}
              >
                Asistente
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center">
                {messages.length > 0 && (
                  <Button size="small" variant="text" onClick={onClear} disabled={busy}>
                    Limpiar
                  </Button>
                )}
                <IconButton
                  size="small"
                  aria-label="Cerrar asistente"
                  onClick={() => setOpen(false)}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Stack>
            </Stack>

            <Box
              ref={listRef}
              sx={{
                flex: 1,
                minHeight: 160,
                maxHeight: 280,
                overflowY: 'auto',
                px: 1.5,
                py: 1.25,
              }}
            >
              {messages.length === 0 ? (
                <Box
                  sx={{
                    alignSelf: 'flex-start',
                    maxWidth: '90%',
                    px: 1.25,
                    py: 0.85,
                    mb: showSuggestions ? 1.25 : 0,
                    borderRadius: 1.5,
                    border: 1,
                    borderColor: 'divider',
                    bgcolor: 'transparent',
                  }}
                >
                  <Typography variant="body2">
                    Hola. Soy el asistente de la jornada. Pregúntame por la bodega, los platos, las
                    recetas o las compras. Si quieres sacar platos, te pido confirmación antes.
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={1}>
                  {messages.map((message, index) => (
                    <Box
                      key={`${message.role}-${index}`}
                      sx={{
                        alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
                        maxWidth: '90%',
                        px: 1.25,
                        py: 0.85,
                        borderRadius: 1.5,
                        border: 1,
                        borderColor: 'divider',
                        bgcolor: message.role === 'user' ? 'action.selected' : 'transparent',
                      }}
                    >
                      <ChatMarkdown text={message.text} />
                    </Box>
                  ))}
                </Stack>
              )}

              {showSuggestions && (
                <Stack direction="row" spacing={0.75} useFlexGap flexWrap="wrap" sx={{ mt: 0.5 }}>
                  {SUGGESTIONS.map((text) => (
                    <Chip
                      key={text}
                      label={text}
                      size="small"
                      clickable
                      disabled={busy || !available}
                      onClick={() => sendSuggestion(text)}
                      sx={{
                        fontFamily: 'Outfit, system-ui, sans-serif',
                        borderColor: 'divider',
                      }}
                      variant="outlined"
                    />
                  ))}
                </Stack>
              )}
            </Box>

            {busy && <LinearProgress />}

            {error && (
              <Alert severity={available ? 'error' : 'warning'} sx={{ mx: 1.5, mb: 1 }}>
                {error}
              </Alert>
            )}

            {pendingAction && (
              <Box
                sx={{
                  mx: 1.5,
                  mb: 1,
                  px: 1.5,
                  py: 1.25,
                  borderRadius: 1,
                  bgcolor: confirmSurface,
                  color: confirmInk,
                  border: 1,
                  borderColor: confirmInk,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="body2" sx={{ fontWeight: 500, color: 'inherit' }}>
                  ¿Salen {pendingAction.count} platos?
                </Typography>
                <Button
                  size="small"
                  variant="contained"
                  onClick={onConfirm}
                  disabled={busy}
                  sx={{
                    bgcolor: confirmInk,
                    color: mode === 'dark' ? '#1A1410' : '#FFF8F2',
                    '&:hover': { bgcolor: confirmInk, filter: 'brightness(0.95)' },
                  }}
                >
                  Confirmar {pendingAction.count}
                </Button>
              </Box>
            )}

            <Stack
              component="form"
              direction="row"
              spacing={1}
              alignItems="center"
              onSubmit={submit}
              sx={{
                px: 1.5,
                py: 1.25,
                borderTop: 1,
                borderColor: 'divider',
              }}
            >
              <TextField
                size="small"
                fullWidth
                multiline
                minRows={1}
                maxRows={4}
                label="Mensaje"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onDraftKeyDown}
                disabled={busy || !available}
                placeholder="Escribe tu pregunta sobre la jornada"
                autoFocus
              />
              <Button
                type="submit"
                variant="contained"
                disabled={busy || !available || draft.trim() === ''}
                sx={{ flexShrink: 0 }}
              >
                Enviar
              </Button>
            </Stack>
          </Paper>
        )}
      </AnimatePresence>

      <Badge
        color="error"
        variant="dot"
        invisible={!needsAttention || open}
        overlap="circular"
        sx={{
          '& .MuiBadge-badge': {
            bgcolor: confirmInk,
          },
        }}
      >
        <Fab
          color="primary"
          aria-label={open ? 'Cerrar asistente' : 'Abrir asistente'}
          onClick={() => setOpen((value) => !value)}
          sx={{
            boxShadow: 4,
          }}
        >
          {open ? <CloseIcon /> : <ChatIcon />}
        </Fab>
      </Badge>
    </Box>
  )
}
