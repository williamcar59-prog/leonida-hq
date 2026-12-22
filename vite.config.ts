import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Portas reservadas (registradas em MANUAL_IA_UTEIS/01-inventario):
//   dev 5183 · preview 4182
const pacote = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

function carimbo(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  const dia = `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`
  const hora = `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  return `${dia} ${hora}`
}

export default defineConfig(() => {
  // GitHub Pages serve em /<repo>/ (o workflow define BASE_PATH); local fica '/'.
  const base = process.env.BASE_PATH || '/'
  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'prompt',
        injectRegister: false,
        manifest: {
          name: 'Leonida HQ — GTA 6 Companion',
          short_name: 'Leonida HQ',
          description:
            'Guia companheiro do GTA 6: roteiro completo dos Capítulos 1 a 5, mapa interativo de Leonida, missões e perdíveis, garagem com catálogo de carros e bolsas, cofres, dinheiro e preparação para o final.',
          lang: 'pt-BR',
          // start_url/scope OMITIDOS: o plugin aplica o `base` (local '/' ou '/leonida-hq/').
          display: 'standalone',
          orientation: 'portrait',
          theme_color: '#08060f',
          background_color: '#08060f',
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,jpg,jpeg,webp,woff2}'],
          navigateFallback: `${base}index.html`,
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
        },
      }),
    ],
    define: {
      __VERSAO__: JSON.stringify(pacote.version),
      __BUILD__: JSON.stringify(carimbo(new Date())),
    },
    server: {
      port: 5183,
      host: true,
      watch: {
        ignored: ['**/dist/**', '**/node_modules/**'],
      },
    },
    preview: {
      port: 4182,
      host: true,
    },
  }
})
