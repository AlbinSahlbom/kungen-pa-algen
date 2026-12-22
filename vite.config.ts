import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => ({
  // Testläget finns bara i `npm run build:test`, aldrig i den publicerade versionen.
  define: { __TESTLAGE__: JSON.stringify(mode === 'testlage') },
  // Spelet ligger i en undermapp på GitHub Pages.
  base: '/kungen-pa-algen/',
  // Saknade filer ska ge 404 även lokalt, precis som på GitHub Pages.
  appType: 'mpa',
  plugins: [
    VitePWA({
      // Spelet registrerar själv sin service worker i src/platform/pwa.ts.
      injectRegister: null,
      registerType: 'prompt',
      manifest: {
        id: '/kungen-pa-algen/',
        name: 'Kungen på älgen',
        short_name: 'Älgkungen',
        description: 'Rid genom sagoskogen på en älg, kasta spiror och återta borgen.',
        lang: 'sv',
        start_url: '/kungen-pa-algen/',
        scope: '/kungen-pa-algen/',
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone'],
        orientation: 'portrait',
        background_color: '#0d1a17',
        theme_color: '#0d1a17',
        categories: ['games'],
        icons: [
          { src: 'ikon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'ikon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'ikon-maskerbar-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,json,xml,wav,mp3,webmanifest}'],
        maximumFileSizeToCacheInBytes: 5_000_000,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  build: {
    outDir: mode === 'testlage' ? 'dist-test' : 'dist',
    target: 'es2022',
    // Egna filer för all grafik och allt ljud, så att de får hash i namnet och kan cachas.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
}));
