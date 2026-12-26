/** Morning alert without a server: the installed app is woken by the browser, reads the saved fields, checks the forecast and shows one notification. */
import { get, set } from 'idb-keyval';
import type { Field } from '../store/store';
import { useStore } from '../store/store';
import type { Lang } from './text';
export interface Mirror { fields: Field[]; lang: Lang; on: boolean }
/** Keeps a copy of the fields where the background worker can read them. */
export function mirror() {
  let last = ''; const go = () => { const s = useStore.getState(), m: Mirror = { fields: s.fields.filter((f) => !f.sample), lang: s.lang, on: s.alerts }, k = JSON.stringify(m); if (k !== last) { last = k; set('mirror', m).catch(() => { last = ''; }); } };
  go(); useStore.subscribe(go);
}
/* eslint-disable @typescript-eslint/no-explicit-any */
export type AlertState = 'on' | 'denied' | 'install' | 'unsupported';
export async function turnOn(): Promise<AlertState> {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return 'unsupported';
  if ((await Notification.requestPermission()) !== 'granted') return 'denied';
  const reg: any = await navigator.serviceWorker.ready; if (!reg.periodicSync) return 'unsupported';
  try { await reg.periodicSync.register('morning', { minInterval: 6 * 3_600_000 }); return 'on'; } catch { return 'install'; }
}
export async function turnOff() { const reg: any = await navigator.serviceWorker?.ready; await reg?.periodicSync?.unregister('morning').catch(() => {}); }
export async function tryNow() { (await navigator.serviceWorker.ready).active?.postMessage('try-alert'); }
export const lastAlert = () => get<string>('last-alert');
