import { createTheme } from '@mui/material/styles';

const darkBg = '#0E0F10';
const darkPaper = '#16181A';
const darkText = '#F4F1EA';
const darkAccent = '#E8A06A';
const darkDivider = 'rgba(255,255,255,0.08)';
const darkError = '#E08A8A';
const darkSuccess = '#8FBF9A';

const lightBg = '#EDE8DC';
const lightPaper = '#F7F3EA';
const lightText = '#1A1A1A';
const lightAccent = '#C45C26';
const lightDivider = 'rgba(74, 72, 48, 0.16)';
const lightError = '#9B2C2C';
const lightSuccess = '#2F6B45';

export const theme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-mui-color-scheme',
  },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: lightAccent },
        secondary: { main: lightAccent },
        error: { main: lightError },
        success: { main: lightSuccess },
        info: { main: lightAccent },
        warning: { main: lightAccent },
        background: { default: lightBg, paper: lightPaper },
        text: { primary: lightText, secondary: 'rgba(26,26,26,0.64)' },
        divider: lightDivider,
        action: {
          hover: 'rgba(26,26,26,0.04)',
          selected: 'rgba(196,92,38,0.08)',
          focus: 'rgba(196,92,38,0.16)',
        },
      },
    },
    dark: {
      palette: {
        primary: { main: darkAccent },
        secondary: { main: darkAccent },
        error: { main: darkError },
        success: { main: darkSuccess },
        info: { main: darkAccent },
        warning: { main: darkAccent },
        background: { default: darkBg, paper: darkPaper },
        text: { primary: darkText, secondary: 'rgba(244,241,234,0.64)' },
        divider: darkDivider,
        action: {
          hover: 'rgba(255,255,255,0.04)',
          selected: 'rgba(232,160,106,0.12)',
          focus: 'rgba(232,160,106,0.2)',
        },
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Outfit, system-ui, sans-serif',
    h1: { fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 },
    h2: { fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 },
    h3: { fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 },
    h4: { fontFamily: 'Outfit, system-ui, sans-serif', fontWeight: 500 },
    h5: { fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 },
    h6: { fontFamily: 'Fraunces, Georgia, serif', fontWeight: 560 },
    button: { fontFamily: 'Outfit, system-ui, sans-serif', fontWeight: 500 },
  },
  components: {
    MuiButton: {
      defaultProps: { variant: 'contained', disableElevation: true },
      styleOverrides: {
        root: ({ theme: buttonTheme }) => ({
          textTransform: 'none',
          borderRadius: 8,
          fontWeight: 500,
          boxShadow: 'none',
          '&:hover': { boxShadow: 'none' },
          '&:focus-visible': {
            outline: `2px solid ${buttonTheme.vars.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: cardTheme }) => ({
          borderRadius: 12,
          border: `1px solid ${cardTheme.vars.palette.divider}`,
          boxShadow: 'none',
          backgroundImage: 'none',
          transition: 'background-color 160ms ease-out',
          '@media (hover: hover) and (pointer: fine)': {
            '&:hover': {
              backgroundColor: cardTheme.vars.palette.action.hover,
            },
          },
        }),
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: ({ theme: paperTheme }) => ({
          border: `1px solid ${paperTheme.vars.palette.divider}`,
          backgroundImage: 'none',
          boxShadow: 'none',
        }),
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          animationDuration: '2.4s',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: 'none',
        },
        standardError: ({ theme: alertTheme }) => ({
          backgroundColor: alertTheme.vars.palette.background.paper,
          color: alertTheme.vars.palette.error.main,
          border: `1px solid ${alertTheme.vars.palette.error.main}`,
          '& .MuiAlert-icon': { color: alertTheme.vars.palette.error.main },
        }),
        standardSuccess: ({ theme: alertTheme }) => ({
          backgroundColor: alertTheme.vars.palette.background.paper,
          color: alertTheme.vars.palette.success.main,
          border: `1px solid ${alertTheme.vars.palette.success.main}`,
          '& .MuiAlert-icon': { color: alertTheme.vars.palette.success.main },
        }),
        standardInfo: ({ theme: alertTheme }) => ({
          backgroundColor: alertTheme.vars.palette.background.paper,
          color: alertTheme.vars.palette.text.primary,
          border: `1px solid ${alertTheme.vars.palette.divider}`,
          '& .MuiAlert-icon': { color: alertTheme.vars.palette.primary.main },
        }),
        standardWarning: ({ theme: alertTheme }) => ({
          backgroundColor: alertTheme.vars.palette.background.paper,
          color: alertTheme.vars.palette.text.primary,
          border: `1px solid ${alertTheme.vars.palette.divider}`,
          '& .MuiAlert-icon': { color: alertTheme.vars.palette.primary.main },
        }),
        filledError: ({ theme: alertTheme }) => ({
          backgroundColor: alertTheme.vars.palette.error.main,
          color: alertTheme.vars.palette.background.paper,
          border: 'none',
          '& .MuiAlert-icon': { color: 'inherit' },
        }),
        filledSuccess: ({ theme: alertTheme }) => ({
          backgroundColor: alertTheme.vars.palette.success.main,
          color: alertTheme.vars.palette.background.paper,
          border: 'none',
          '& .MuiAlert-icon': { color: 'inherit' },
        }),
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: ({ theme: iconTheme }) => ({
          borderRadius: 8,
          '&:focus-visible': {
            outline: `2px solid ${iconTheme.vars.palette.primary.main}`,
            outlineOffset: 2,
          },
        }),
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined' },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme: inputTheme }) => ({
          borderRadius: 8,
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: inputTheme.vars.palette.primary.main,
            borderWidth: 1,
          },
        }),
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: 40,
        },
        indicator: ({ theme: tabsTheme }) => ({
          height: 2,
          backgroundColor: tabsTheme.vars.palette.primary.main,
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          minHeight: 40,
          fontWeight: 500,
          fontFamily: 'Outfit, system-ui, sans-serif',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 12,
          boxShadow: 'none',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          height: 1,
          borderRadius: 0,
          backgroundColor: 'transparent',
        },
        bar: ({ theme: progressTheme }) => ({
          backgroundColor: progressTheme.vars.palette.primary.main,
        }),
      },
    },
  },
});
