import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

// Mesmo padrão do backend (vitest.config.ts): globals true, arquivos *.spec.*.
export default defineConfig({
  plugins: [react()],
  envDir: path.resolve(rootDir, '..'),
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.spec.{ts,tsx}'],
  },
})
