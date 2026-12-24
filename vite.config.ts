import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig, loadEnv} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {buildPwaOptions} from './pwa.config';
import {excluirMazosPendientes} from './scripts/excluir-mazos-pendientes';
import {seo} from './scripts/seo';

export default defineConfig(({mode, command}) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    // El modo y NODE_ENV no identifican a Vitest. Ningún build admite fixtures.
    define: command === 'build' ? {
      'import.meta.env.VITE_INTERNAL_DECKS_TEST_FIXTURE': JSON.stringify('false'),
    } : {},
    build: {rollupOptions: {output: {sourcemapExcludeSources: true}}},
    plugins: [
      // C1: los mazos pendientes de revisión no viajan en el bundle de producción.
      excluirMazosPendientes({include: env.VITE_INCLUDE_PENDING_DECKS === 'true'}),
      react(),
      seo(env.VITE_SITE_URL),
      tailwindcss(),
      VitePWA(buildPwaOptions(env.VITE_SUPABASE_URL, process.env.VERCEL_ENV)),
    ],
    resolve: {
      alias: {
        '@': new URL('.', import.meta.url).pathname,
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
