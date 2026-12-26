import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { api } from './server/api-plugin';

const API: Record<string, () => Promise<Record<string, unknown>>> = { ask: () => import('./api/ask'), diagnose: () => import('./api/diagnose'), mandi: () => import('./api/mandi'), health: () => import('./api/health'), soilcard: () => import('./api/soilcard') };
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    // Parts that only some visits need sit in assets/lazy, outside the offline install.
    build: { target: 'es2022', rolldownOptions: { output: { chunkFileNames: (c: { moduleIds: string[] }) => (c.moduleIds.some((m) => /geotiff|supabase|onnxruntime|pako|lerc|zstd|src\/locales/.test(m)) ? 'assets/lazy/[name]-[hash].js' : 'assets/[name]-[hash].js') } } }, worker: { format: 'es' as const },
    plugins: [react(), api((n) => (Object.hasOwn(API, n) ? API[n]() : Promise.reject(new Error('unknown')))), VitePWA({
      registerType: 'autoUpdate', includeAssets: ['icon.svg'],
      manifest: { name: 'KrishiVaani', short_name: 'KrishiVaani', description: 'Ask your field what it needs today.', start_url: '/', display: 'standalone', background_color: '#edf6e6', theme_color: '#2c86d2', lang: 'en-IN', categories: ['agriculture', 'productivity', 'weather'], icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
      strategies: 'injectManifest', srcDir: 'src', filename: 'sw.ts',
      // Languages, the leaf model and the satellite reader are saved when first used, so the first visit stays small.
      injectManifest: { rollupFormat: 'iife', globPatterns: ['index.html', '**/*.css', 'assets/*.js', 'icon.svg', 'favicon.svg', 'icon-192.png', 'assets/*{latin,rupee,deva}*.woff2'], maximumFileSizeToCacheInBytes: 4_000_000 },
    })],
  };
});
