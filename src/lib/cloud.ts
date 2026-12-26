/** Optional shared database. Everything here stays off, and unloaded, until the two public settings exist. */
import type { SupabaseClient, User } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import { useStore } from '../store/store';
import { merge, type Base, type Row } from './sync';
const URL_ = import.meta.env.VITE_SUPABASE_URL as string | undefined, KEY_ = import.meta.env.VITE_SUPABASE_KEY as string | undefined;
export const cloudOn = !!(URL_ && KEY_);
let c: Promise<SupabaseClient> | null = null;
export const client = () => (c ??= import('@supabase/supabase-js').then((m) => m.createClient(URL_!, KEY_!)));
export function useUser(): User | null | undefined {
  const [u, set] = useState<User | null | undefined>(cloudOn ? undefined : null);
  useEffect(() => { if (!cloudOn) return; let off = () => {}; let live = true; void client().then((s) => { void s.auth.getSession().then(({ data }) => live && set(data.session?.user ?? null)); const { data } = s.auth.onAuthStateChange((_, x) => set(x?.user ?? null)); off = () => data.subscription.unsubscribe(); if (!live) off(); }); return () => { live = false; off(); }; }, []);
  return u;
}
interface Mark { user: string; since: string; base: Base }
const MARK = 'krishivaani-sync', read = (): Mark | null => { try { return JSON.parse(localStorage.getItem(MARK) ?? 'null'); } catch { return null; } };
let busy: Promise<void> | null = null;
export function sync(): Promise<void> {
  return (busy ??= (async () => {
    const s = await client(), user = (await s.auth.getSession()).data.session?.user; if (!user) return;
    const old = read(), mark = old?.user === user.id ? old : { user: user.id, since: '1970-01-01T00:00:00Z', base: {} };
    // Look back two minutes so a row saved while we were reading is not missed.
    const from = new Date(Math.max(0, Date.parse(mark.since) - 120_000)).toISOString(), rows: (Row & { updated_at: string })[] = [];
    for (let i = 0; ; i += 500) { const { data, error } = await s.from('kv_records').select('kind,id,data,deleted,updated_at').gte('updated_at', from).order('updated_at').order('id').range(i, i + 499); if (error) throw error; rows.push(...(data as typeof rows)); if (data.length < 500) break; }
    const st = useStore.getState(), out = merge(st, mark.base, rows);
    if (out.push.length) { const at = new Date().toISOString(); for (let i = 0; i < out.push.length; i += 100) { const { error } = await s.from('kv_records').upsert(out.push.slice(i, i + 100).map((r) => ({ ...r, updated_at: at }))); if (error) throw error; } }
    useStore.setState({ ...out.data, current: out.data.fields.some((f) => f.id === st.current) ? st.current : out.data.fields[0]?.id ?? null });
    localStorage.setItem(MARK, JSON.stringify({ user: user.id, since: rows.at(-1)?.updated_at ?? mark.since, base: out.base }));
  })().finally(() => { busy = null; }));
}
/** Keeps signed-in phones up to date: at start, when the network returns, and a little after each change. */
export function keepSynced() {
  if (!cloudOn || !Object.keys(localStorage).some((k) => k.startsWith('sb-'))) return; let id = 0;
  const go = () => void sync().catch((e) => console.warn('sync', e)); go(); addEventListener('online', go);
  useStore.subscribe((a, b) => { if (busy || (a.fields === b.fields && a.ledger === b.ledger && a.scans === b.scans && a.claims === b.claims)) return; clearTimeout(id); id = window.setTimeout(go, 4000); });
}
export const forget = () => localStorage.removeItem(MARK);
export async function report(crop: string, disease: string, lat: number, lon: number) { const { error } = await (await client()).rpc('kv_report', { p_crop: crop, p_disease: disease, p_lat: lat, p_lon: lon }); if (error) throw error; }
export interface Spot { crop: string; disease: string; lat: number; lon: number; farmers: number; latest: string }
export async function nearby(lat: number, lon: number): Promise<Spot[]> { const { data, error } = await (await client()).rpc('kv_nearby', { p_lat: lat, p_lon: lon }); if (error) throw error; return data as Spot[]; }
export const km = (a: { lat: number; lon: number }, b: { lat: number; lon: number }) => { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r; return 6371 * Math.hypot(x, y); };
