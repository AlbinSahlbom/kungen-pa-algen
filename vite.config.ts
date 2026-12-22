import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => ({
  // Testläget finns bara i `npm run build:test`, aldrig i den publicerade versionen.
  define: { __TESTLAGE__: JSON.stringify(mode === 'testlage') },
  // Spelet ligger i en undermapp på GitHub Pages.
  base: '/kungen-pa-algen/',
  // Saknade filer ska ge 404 även lokalt, precis som på GitHub Pages.
  appType: 'mpa',
  build: {
    outDir: mode === 'testlage' ? 'dist-test' : 'dist',
    target: 'es2022',
    // Egna filer för all grafik och allt ljud, så att de får hash i namnet och kan cachas.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
}));
