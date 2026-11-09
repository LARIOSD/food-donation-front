import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import { Box, Link } from '@mui/material'

type ChatMarkdownProps = {
  text: string
}

function isSafeHref(href: string | undefined): boolean {
  if (!href) return false
  return href.startsWith('http://') || href.startsWith('https://')
}

const headingSx = {
  m: 0,
  fontFamily: 'Fraunces, Georgia, serif',
  fontWeight: 560,
  lineHeight: 1.3,
  '& + p, & + ul, & + ol': { mt: 0.75 },
} as const

const components: Components = {
  h1: ({ children }) => (
    <Box
      component="h1"
      sx={{
        ...headingSx,
        mt: 1.5,
        fontSize: '1.15rem',
      }}
    >
      {children}
    </Box>
  ),
  h2: ({ children }) => (
    <Box
      component="h2"
      sx={{
        ...headingSx,
        mt: 1.5,
        fontSize: '1rem',
      }}
    >
      {children}
    </Box>
  ),
  hr: () => (
    <Box
      component="hr"
      sx={{
        m: 0,
        my: 1.5,
        border: 0,
        borderTop: 1,
        borderColor: 'divider',
      }}
    />
  ),
  p: ({ children }) => (
    <Box
      component="p"
      sx={{
        m: 0,
        fontSize: '0.875rem',
        lineHeight: 1.43,
        '& + &': { mt: 0.75 },
      }}
    >
      {children}
    </Box>
  ),
  strong: ({ children }) => (
    <Box component="strong" sx={{ fontWeight: 600 }}>
      {children}
    </Box>
  ),
  em: ({ children }) => (
    <Box component="em" sx={{ fontStyle: 'italic' }}>
      {children}
    </Box>
  ),
  ul: ({ children }) => (
    <Box
      component="ul"
      sx={{
        m: 0,
        pl: 2,
        fontSize: '0.875rem',
        lineHeight: 1.43,
        '& + p, & + ul, & + ol': { mt: 0.75 },
      }}
    >
      {children}
    </Box>
  ),
  ol: ({ children }) => (
    <Box
      component="ol"
      sx={{
        m: 0,
        pl: 2,
        fontSize: '0.875rem',
        lineHeight: 1.43,
        '& + p, & + ul, & + ol': { mt: 0.75 },
      }}
    >
      {children}
    </Box>
  ),
  li: ({ children }) => (
    <Box component="li" sx={{ '& + &': { mt: 0.25 } }}>
      {children}
    </Box>
  ),
  pre: ({ children }) => (
    <Box
      component="pre"
      sx={{
        m: 0,
        my: 0.75,
        px: 1,
        py: 0.75,
        overflowX: 'auto',
        borderRadius: 1,
        bgcolor: 'action.hover',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontSize: '0.8rem',
        lineHeight: 1.4,
      }}
    >
      {children}
    </Box>
  ),
  code: ({ children }) => (
    <Box
      component="code"
      sx={{
        px: 0.5,
        py: 0.15,
        borderRadius: 0.5,
        bgcolor: 'action.hover',
        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
        fontSize: '0.8rem',
      }}
    >
      {children}
    </Box>
  ),
  a: ({ href, children }) => {
    if (!isSafeHref(href)) {
      return <Box component="span">{children}</Box>
    }
    return (
      <Link href={href} target="_blank" rel="noopener noreferrer" underline="hover">
        {children}
      </Link>
    )
  },
  img: () => null,
}

export function ChatMarkdown({ text }: ChatMarkdownProps) {
  return (
    <Box
      sx={{
        fontSize: '0.875rem',
        lineHeight: 1.43,
        wordBreak: 'break-word',
        '& > *:first-of-type': { mt: 0 },
        '& > *:last-child': { mb: 0 },
      }}
    >
      <ReactMarkdown components={components}>{text}</ReactMarkdown>
    </Box>
  )
}
