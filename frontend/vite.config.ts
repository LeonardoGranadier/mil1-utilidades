import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const rootDir = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // PWA (ADR-046, §106.1) — só o essencial: manifest + precache dos
    // arquivos estáticos do build (JS/CSS/HTML/ícones), gerado pelo
    // próprio plugin (Workbox) em vez de escrever um service worker à
    // mão. Nenhuma chamada de API (`VITE_API_URL`) é cacheada em runtime
    // — só isso já deixa as ferramentas 100% client-side (a maioria do
    // catálogo) funcionando offline depois da primeira visita; as que
    // dependem do backend continuam exigindo rede, como já era esperado.
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // Padrão do plugin só inclui js/css/html — sem isso, a logo do
        // cabeçalho, o favicon e a imagem de compartilhamento (todas em
        // `public/`) ficariam de fora do precache e quebrariam offline
        // (achado real: confirmado com um teste offline de verdade via
        // Playwright, não só lendo a config — a logo do cabeçalho aparecia
        // quebrada na primeira versão desta ADR).
        globPatterns: ['**/*.{js,css,html,png,svg,ico,webp}'],
        // O precache padrão baixaria TODOS os chunks do build sozinho, em
        // segundo plano, logo após a primeira visita — inclusive os dois
        // que foram deliberadamente lazy-loaded por serem desproporcionais
        // (GeneratePersonForm ~166KB gzip por causa do faker, ADR-031;
        // SqlFormatterForm ~75KB gzip, ADR-041), justamente pra não gastar
        // banda de quem nunca abre essas duas ferramentas específicas.
        // Excluídos do precache e cacheados só sob demanda (na primeira
        // vez que alguém realmente abre uma delas) — mantém a mesma
        // economia de banda da decisão original, agora também offline.
        globIgnores: ['**/GeneratePersonForm-*.js', '**/SqlFormatterForm-*.js'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/assets\/(GeneratePersonForm|SqlFormatterForm)-.*\.js$/.test(url.pathname),
            handler: 'CacheFirst',
            options: {
              cacheName: 'on-demand-tool-chunks',
              expiration: { maxEntries: 4, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
      manifest: {
        name: 'Mil1 Utilidades',
        short_name: 'Mil1',
        description:
          'Ferramentas online gratuitas: PDF, imagens, áudio/vídeo, links, dev tools e mais — a maioria roda inteira no seu navegador.',
        theme_color: '#150b24',
        background_color: '#150b24',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  // Lê o .env compartilhado na raiz do monorepo (mesmo arquivo usado pelo backend).
  envDir: path.resolve(rootDir, '..'),
})
