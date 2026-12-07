import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/readex-pro/arabic-500.css'
import '@fontsource/readex-pro/arabic-700.css'
import '@fontsource/readex-pro/latin-500.css'
import '@fontsource/readex-pro/latin-700.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
