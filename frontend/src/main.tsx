import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LanguageProvider } from './context/LanguageProvider.tsx'
import './index.css'
import App from './App.tsx'
import { reloadOnMissingFile } from './utils/newVersion'

reloadOnMissingFile()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
)
