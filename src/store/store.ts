import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CropId, Soil } from '../data/crops';
import type { Lang } from '../lib/i18n';
import type { Place, Weather } from '../lib/weather';

export interface Field {
  id: string; name: string; crop: CropId; sown: string; acres: number; soil: Soil; place: Place;
  watered?: string; done: string[]; sample?: boolean;
}
export interface Entry { id: string; field: string; date: string; kind: 'cost' | 'sale'; what: string; amount: number; qty?: number }
export interface Scan { id: string; at: number; crop: string; disease: string; score: number; thumb: string }
export interface Msg { id: string; from: 'me' | 'vaani'; text: string; at: number; via?: 'ai' | 'book'; links?: string[] }
export type Look = 'sky' | 'day' | 'night';

interface State {
  lang: Lang; voice: string; look: Look; speak: boolean;
  fields: Field[]; current: string | null; ledger: Entry[]; scans: Scan[]; chat: Msg[];
  weather: Record<string, Weather>;
  set: (p: Partial<State>) => void;
  addField: (f: Omit<Field, 'id' | 'done'>) => string;
  editField: (id: string, p: Partial<Field>) => void;
  removeField: (id: string) => void;
  toggleTask: (id: string, task: string) => void;
}
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
const guess = (): Lang => { const l = typeof navigator === 'undefined' ? 'en' : navigator.language.slice(0, 2); return l === 'hi' || l === 'mr' ? l : 'en'; };

export const KEY = 'krishivaani';
export const useStore = create<State>()(persist((set) => ({
  lang: guess(), voice: guess(), look: 'sky', speak: true,
  fields: [], current: null, ledger: [], scans: [], chat: [], weather: {},
  set: (p) => set(p),
  addField: (f) => { const id = uid(); set((s) => ({ fields: [...s.fields, { ...f, id, done: [] }], current: id })); return id; },
  editField: (id, p) => set((s) => ({ fields: s.fields.map((f) => (f.id === id ? { ...f, ...p } : f)) })),
  removeField: (id) => set((s) => {
    const fields = s.fields.filter((f) => f.id !== id);
    return { fields, current: s.current === id ? fields[0]?.id ?? null : s.current, ledger: s.ledger.filter((e) => e.field !== id) };
  }),
  toggleTask: (id, t) => set((s) => ({ fields: s.fields.map((f) => (f.id === id ? { ...f, done: f.done.includes(t) ? f.done.filter((x) => x !== t) : [...f.done, t] } : f)) })),
}), { name: KEY, version: 1 }));
export const useField = () => useStore((s) => s.fields.find((f) => f.id === s.current) ?? s.fields[0] ?? null);
