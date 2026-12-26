import { useEffect, useState } from 'react';
import { fetchWeather, type Place, type Weather } from '../lib/weather';
import { useStore } from './store';

const FRESH = 40 * 60_000, KEEP = 3 * 86_400_000;
export const placeKey = (p: Place) => `${p.lat.toFixed(2)},${p.lon.toFixed(2)}`;
const busy = new Map<string, Promise<Weather>>();

/** Shows the saved forecast at once, then refreshes it. Old forecasts are kept for three days without signal. */
export function useWeather(place?: Place | null): { weather: Weather | null; state: 'ok' | 'loading' | 'stale' | 'failed'; retry: () => void } {
  const key = place ? placeKey(place) : '', saved = useStore((s) => (key ? s.weather[key] : undefined)), [failed, setFailed] = useState(false), [n, setN] = useState(0);
  useEffect(() => {
    if (!place) return; let live = true; setFailed(false);
    const old = useStore.getState().weather[key]; if (old && Date.now() - old.at < FRESH && !n) return;
    const p = busy.get(key) ?? fetchWeather(place).finally(() => busy.delete(key)); busy.set(key, p);
    p.then((w) => useStore.setState((s) => ({ weather: { ...Object.fromEntries(Object.entries(s.weather).filter(([, v]) => Date.now() - v.at < KEEP).slice(-5)), [key]: w } }))).catch(() => live && setFailed(true));
    const online = () => setN((x) => x + 1); addEventListener('online', online);
    return () => { live = false; removeEventListener('online', online); };
  }, [key, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const usable = saved && Date.now() - saved.at < KEEP ? saved : null;
  return { weather: usable, state: usable ? (failed ? 'stale' : 'ok') : failed ? 'failed' : 'loading', retry: () => setN((x) => x + 1) };
}
