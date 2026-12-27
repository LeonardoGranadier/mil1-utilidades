import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LanguageProvider } from './context/LanguageProvider.tsx'
import './index.css'
import App from './App.tsx'
import { reloadOnMissingFile } from './utils/newVersion'
import { preloadCurrentTool } from './utils/preloadCurrentTool'

reloadOnMissingFile()

const root = document.getElementById('root')!

function start() {
  createRoot(root).render(
    <StrictMode>
      <LanguageProvider>
        <App />
      </LanguageProvider>
    </StrictMode>,
  )
}

// Só espera quando já há o texto pronto na tela.
if (root.hasChildNodes()) void preloadCurrentTool(window.location.pathname).then(start)
else start()
