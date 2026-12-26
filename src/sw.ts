/// <reference lib="webworker" />
import { get, set } from 'idb-keyval';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, createHandlerBoundToURL, precacheAndRoute } from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';
import type { Mirror } from './lib/alerts';
import { buildPlan } from './lib/advice';
import { isoDay } from './lib/agro';
import { loadLang } from './lib/text';
import { fetchWeather } from './lib/weather';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: { url: string; revision: string | null }[] };
self.addEventListener('install', () => void self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html'), { denylist: [/^\/api\//] }));
// Large files are kept the first time they are needed.
registerRoute(({ url }) => url.origin === self.location.origin && (url.pathname.startsWith('/model/') || url.pathname.endsWith('.wasm')), new CacheFirst({ cacheName: 'leaf-model-v2', matchOptions: { ignoreVary: true }, plugins: [new ExpirationPlugin({ maxEntries: 6 })] }));
registerRoute(({ url }) => url.origin === self.location.origin && url.pathname.startsWith('/assets/'), new CacheFirst({ cacheName: 'assets', matchOptions: { ignoreVary: true }, plugins: [new ExpirationPlugin({ maxEntries: 60 })] }));

/** At most one notification a day, and only between 4 am and noon, unless the farmer pressed "Try it". */
async function morning(force = false) {
  const m = await get<Mirror>('mirror'), now = new Date(), today = isoDay(now);
  if (!m?.fields.length || (!force && (!m.on || now.getHours() < 4 || now.getHours() >= 12 || (await get('last-alert')) === today))) return;
  await loadLang(m.lang);
  const found: { level: number; title: string; body: string; field: string }[] = [];
  for (const f of m.fields.slice(0, 4)) { const p = buildPlan(f, await fetchWeather(f.place), m.lang, now), top = p.items[0]; if (top) found.push({ ...top, field: f.name }); }
  found.sort((a, b) => b.level - a.level); const best = found[0]; if (!best || (!force && best.level < 1)) return;
  await self.registration.showNotification(`${best.field}: ${best.title}`, { body: best.body, icon: '/icon-192.png', badge: '/icon-192.png', tag: 'morning', lang: m.lang });
  if (!force) await set('last-alert', today);
}
self.addEventListener('periodicsync' as 'sync', (e) => { if ((e as ExtendableEvent & { tag: string }).tag === 'morning') (e as ExtendableEvent).waitUntil(morning()); });
self.addEventListener('message', (e) => { if (e.data === 'try-alert') e.waitUntil(morning(true)); });
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then((c) => (c[0] ? c[0].focus() : self.clients.openWindow('/')))); });
