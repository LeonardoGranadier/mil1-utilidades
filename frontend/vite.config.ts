import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Lê o .env compartilhado na raiz do monorepo (mesmo arquivo usado pelo backend).
  envDir: path.resolve(rootDir, '..'),
})
