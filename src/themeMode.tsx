import { useLayoutEffect, type ReactNode } from 'react';
import { CssBaseline, ThemeProvider } from '@mui/material';
import { useColorScheme } from '@mui/material/styles';
import { theme } from './theme';

type Mode = 'light' | 'dark';

const THEME_COLORS: Record<Mode, string> = {
  light: '#EDE8DC',
  dark: '#0E0F10',
};

function resolvedMode(mode: Mode | 'system' | undefined, systemMode: Mode | undefined): Mode {
  const value = mode === 'system' ? systemMode : mode;
  return value === 'dark' ? 'dark' : 'light';
}

function applyResolvedColor(mode: Mode) {
  const color = THEME_COLORS[mode];
  const root = document.documentElement;
  root.style.colorScheme = mode;
  root.style.backgroundColor = color;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = color;
}

function ThemeColorSync() {
  const { mode, systemMode } = useColorScheme();
  const resolved = resolvedMode(mode, systemMode);

  useLayoutEffect(() => {
    applyResolvedColor(resolved);
  }, [resolved]);

  return null;
}

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider theme={theme} defaultMode="system" modeStorageKey="theme-mode" disableTransitionOnChange>
      <CssBaseline />
      <ThemeColorSync />
      {children}
    </ThemeProvider>
  );
}

export function useThemeMode() {
  const { allColorSchemes, mode, systemMode, setMode } = useColorScheme();
  if (allColorSchemes.length === 0) {
    throw new Error('useThemeMode must be used within ThemeModeProvider');
  }
  const resolved = resolvedMode(mode, systemMode);

  return {
    mode: resolved,
    setMode: (next: Mode) => setMode(next),
    toggleMode: () => setMode(resolved === 'dark' ? 'light' : 'dark'),
  };
}
