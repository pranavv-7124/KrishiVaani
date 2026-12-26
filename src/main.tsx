import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import './styles/app.css';
import { loadLang } from './lib/text';
import { keepSynced } from './lib/cloud';
import { mirror } from './lib/alerts';
import { router } from './router';
import { useStore } from './store/store';

mirror();
keepSynced();
await loadLang(useStore.getState().lang).catch(() => {}); // English until it can load, without forgetting the choice
createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>);

// The first visit loads its files before the offline worker is awake. Hand them over once it is.
void navigator.serviceWorker?.ready.then(async () => { const c = await caches.open('assets'); for (const e of performance.getEntriesByType('resource')) if (e.name.startsWith(`${location.origin}/assets/`) && !(await caches.match(e.name))) await c.add(e.name).catch(() => {}); }).catch(() => {});
