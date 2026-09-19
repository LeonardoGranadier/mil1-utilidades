import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Cada arquivo e2e sobe uma AppModule inteira, com workers reais do
    // BullMQ para cada uma das 6 filas de job pesado (ADR-020) — rodar
    // vários arquivos ao mesmo tempo satura CPU/RAM da máquina de dev e os
    // jobs nunca terminam dentro do timeout (confirmado testando: mesma
    // suíte passa em ~23s serializada, mas estoura timeout de 30-50s quando
    // os 6 arquivos rodam em paralelo). Mesma lição do ADR-013/ADR-019:
    // não oversubscrever CPU com operações pesadas concorrentes.
    fileParallelism: false,
  },
});
