import { useEffect, useState } from 'react';
interface Health { ai: boolean; mandi: boolean }
let cache: Promise<Health> | null = null;
const ask = () => (cache ??= fetch('/api/health').then(async (r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : { ai: false, mandi: false })).catch(() => { cache = null; return { ai: false, mandi: false }; }));
/** Which online extras this copy of the app has. */
export function useHealth(): Health | null { const [h, set] = useState<Health | null>(null); useEffect(() => { ask().then(set); }, []); return h; }
export const health = ask;
