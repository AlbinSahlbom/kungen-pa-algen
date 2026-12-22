import { defineConfig } from 'vite';

export default defineConfig({
  // Spelet ligger i en undermapp på GitHub Pages.
  base: '/kungen-pa-algen/',
  // Saknade filer ska ge 404 även lokalt, precis som på GitHub Pages.
  appType: 'mpa',
  build: {
    target: 'es2022',
    // Egna filer för all grafik och allt ljud, så att de får hash i namnet och kan cachas.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
});
