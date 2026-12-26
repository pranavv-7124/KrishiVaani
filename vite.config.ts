import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { api } from './server/api-plugin';

const API: Record<string, () => Promise<Record<string, unknown>>> = { ask: () => import('./api/ask'), diagnose: () => import('./api/diagnose'), mandi: () => import('./api/mandi'), health: () => import('./api/health') };
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    build: { target: 'es2022' },
    plugins: [react(), api((n) => (Object.hasOwn(API, n) ? API[n]() : Promise.reject(new Error('unknown')))), VitePWA({
      registerType: 'autoUpdate', includeAssets: ['icon.svg'],
      manifest: { name: 'KrishiVaani', short_name: 'KrishiVaani', description: 'Ask your field what it needs today.', start_url: '/', display: 'standalone', background_color: '#e6eeec', theme_color: '#4f9ad0', lang: 'en-IN', categories: ['agriculture', 'productivity', 'weather'], icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'icon-192.png'], navigateFallback: '/index.html', navigateFallbackDenylist: [/^\/api\//], maximumFileSizeToCacheInBytes: 4_000_000,
        // The leaf model and its engine are large, so they are saved the first time Leaf doctor is used.
        runtimeCaching: [{ urlPattern: ({ url }) => url.pathname.startsWith('/model/') || url.pathname.endsWith('.wasm'), handler: 'CacheFirst', options: { cacheName: 'leaf-model-v1', expiration: { maxEntries: 6 }, cacheableResponse: { statuses: [200] } } }],
      },
    })],
  };
});
