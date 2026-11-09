import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ThemeModeProvider } from './themeMode'

function Root() {
  return (
    <ThemeModeProvider>
      <App />
    </ThemeModeProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)


