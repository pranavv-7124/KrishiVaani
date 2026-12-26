import { createBrowserRouter } from 'react-router';
import { Broken, Shell } from './ui/Shell';
import Today from './pages/Today';

const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });
export const router = createBrowserRouter([{
  element: <Shell />, errorElement: <Broken />, HydrateFallback: () => null,
  children: [
    { index: true, element: <Today /> },
    { path: 'ask', lazy: page(() => import('./pages/Ask')) },
    { path: 'leaf', lazy: page(() => import('./pages/Leaf')) },
    { path: 'fields', lazy: page(() => import('./pages/Fields')) },
    { path: 'fields/new', lazy: page(() => import('./pages/NewField')) },
    { path: 'fields/:id', lazy: page(() => import('./pages/FieldPage')) },
    { path: 'fields/:id/claim', lazy: page(() => import('./pages/Claim')) },
    { path: 'fields/:id/report', lazy: page(() => import('./pages/Report')) },
    { path: 'animals', lazy: page(() => import('./pages/Animals')) },
    { path: 'nearby', lazy: page(() => import('./pages/Nearby')) },
    { path: 'hire', lazy: page(() => import('./pages/Hire')) },
    { path: 'login', lazy: page(() => import('./pages/Login')) },
    { path: 'market', lazy: page(() => import('./pages/Market')) },
    { path: 'schemes', lazy: page(() => import('./pages/Schemes')) },
    { path: 'tools', lazy: page(() => import('./pages/Tools')) },
    { path: 'help', lazy: page(() => import('./pages/Help')) },
    { path: 'more', lazy: page(() => import('./pages/More')) },
    { path: 'settings', lazy: page(() => import('./pages/Settings')) },
    { path: '*', lazy: page(() => import('./pages/Lost')) },
  ],
}]);
