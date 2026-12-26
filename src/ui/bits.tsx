import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { create } from 'zustand';
import type { Crop, Soil } from '../data/crops';
import { Banner, type SceneName } from './art';
import { paintPlant, paintPlot } from './scene';

const P: Record<string, string> = {
  today: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 2v1.5M12 20.5V22M2 12h1.5M20.500 12H22M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1', field: 'M2 9h20M2 9c0-3 4-5 10-5s10 2 10 5M12 9v12M9 9 4 21M15 9l5 12',
  mic: 'M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3.500', leaf: 'M20 4C9 4 4 9 4 15c0 3 2 5 5 5 6 0 11-5 11-16M4 21C7 15 11 11 15 9', market: 'M4 10v10h16V10M3 10l2-6h14l2 6M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11', spray: 'M8 10h6v11H8zM9.500 10V6h3v4M12.500 7H16M19 4v.01M19 7v.01M19 10v.01M22 5.500v.01M22 8.500v.01', alert: 'M12 3 2 20h20zM12 10v4.500M12 17.200v.01', sack: 'M8 3h8l-2 4c4 2 6 6 6 9 0 4-3 5-8 5s-8-1-8-5c0-3 2-7 6-9zM10 7h4',
  weed: 'M12 21V9M12 13c-4 0-7-2-8-6 5 0 8 2 8 6M12 11c0-4 3-7 8-8 0 5-3 8-8 8', eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', sickle: 'M7 21l3-6M10 15C4 10 6 4 14 3c6 0 8 6 6 11-1-5-5-7-8-4-2 2-2 4-2 5', star: 'm12 3 2.700 6 6.300.700-4.700 4.300 1.300 6.500L12 17.300 6.400 20.500l1.300-6.500L3 9.700 9.300 9z',
  down: 'm6 9 6 6 6-6', back: 'M15 5l-7 7 7 7', tick: 'm5 12.500 4.500 4.500L19 7.500', send: 'M12 20V5M5.500 11 12 4.500 18.500 11', stop: 'M8 8h8v8H8z', camera: 'M3 8h4l2-3h6l2 3h4v12H3zM12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8', phone: 'M6 3h3l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v3c0 2-1 3-3 3C10 21 3 14 3 6c0-2 1-3 3-3', more: 'M4 7h16M4 12h16M4 17h16', tools: 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01', scheme: 'M3 9l9-5 9 5zM5 9v9M10 9v9M14 9v9M19 9v9M3 21h18', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4', speak: 'M4 9v6h4l5 4V5L8 9zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', bin: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14', pin: 'M12 21c5-6 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6 7 12M12 7a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5', plus: 'M12 5v14M5 12h14', sat: 'M9 9l6 6M4 8l4-4 5 5-4 4zM11 16l4-4 5 5-4 4zM5 14a5 5 0 0 0 5 5M2.500 14.500A7.500 7.500 0 0 0 9.500 21.500', cow: 'M5 8c-2 0-3-1-3-3M19 8c2 0 3-1 3-3M6 8c0-2 2-3 6-3s6 1 6 3v5c0 5-3 8-6 8s-6-3-6-8zM9 12v.01M15 12v.01M9 17h6', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21.500h4', doc: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7M14 3v5h5', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21c1-5 4-7 8-7s7 2 8 7',
};
export type IconName = keyof typeof P;
export const Ic = ({ n, className = '' }: { n: string; className?: string }) => <svg className={`ic ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d={P[n]} /></svg>;

export function Plant({ crop, growth = 0.75 }: { crop: Pick<Crop, 'shape' | 'fruit'>; growth?: number }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (r.current) paintPlant(r.current, crop, growth); }, [crop, growth]);
  return <canvas ref={r} aria-hidden="true" />;
}
interface Toast { text: string | null; undo?: () => void; n: number }
const useToast = create<Toast>(() => ({ text: null, n: 0 }));
export const toast = (text: string, undo?: () => void) => useToast.setState((s) => ({ text, undo, n: s.n + 1 }));
export function Toaster({ undoLabel }: { undoLabel: string }) {
  const { text, undo, n } = useToast();
  useEffect(() => { if (!text) return; const id = setTimeout(() => useToast.setState({ text: null }), undo ? 6000 : 3200); return () => clearTimeout(id); }, [n, text, undo]);
  return <div role="status" aria-live="polite">{text && <div className="toast" key={n}>{text}{undo && <button onClick={() => { undo(); useToast.setState({ text: null }); }}>{undoLabel}</button>}</div>}</div>;
}
export function Num({ label, value, onChange, min = 0, step = 'any', unit, blank }: { /** show an empty box instead of 0 */ blank?: boolean; label: string; value: number; onChange: (n: number) => void; min?: number; step?: string; unit?: string }) {
  const show = blank && !value ? '' : String(value), [s, set] = useState(show);
  useEffect(() => { if (Number(s) !== value) set(show); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return <label className="fld"><span>{label}{unit && <span className="soft"> ({unit})</span>}</span><input type="number" inputMode="decimal" min={min} step={step} value={s} onChange={(e) => { set(e.target.value); const n = Number(e.target.value); if ((e.target.value !== '' || blank) && Number.isFinite(n) && n >= min) onChange(n); }} onBlur={() => set(show)} /></label>;
}
export function Pick<T extends string>({ label, options, value, onChange }: { label: string; options: { id: T; name: string }[]; value: T | null; onChange: (v: T) => void }) {
  return <div className="chips" role="group" aria-label={label}>{options.map((o) => <button key={o.id} type="button" className="chip" aria-pressed={value === o.id} onClick={() => onChange(o.id)}>{o.name}</button>)}</div>;
}
const SCENE: [string, SceneName][] = [['/claim', 'storm'], ['/new', 'home'], ['/fields', 'fields'], ['/leaf', 'leaf'], ['/market', 'market'], ['/schemes', 'schemes'], ['/tools', 'tools'], ['/animals', 'animals'], ['/help', 'help'], ['/nearby', 'leaf'], ['/hire', 'fields']];
export function Page({ title, lead, slim, children }: { title: string; lead?: string; slim?: boolean; children: ReactNode }) {
  const at = useLocation().pathname, n = SCENE.find(([k]) => at.includes(k))?.[1] ?? 'home';
  return <><header className={`banner b-${n}`}><Banner n={n} /><div className="banner-text"><h1>{title}</h1>{lead && <p>{lead}</p>}</div></header><div className={`page${slim ? ' slim' : ''}`}><div>{children}</div></div></>;
}
export function Plot({ crop, growth, soil, className = '' }: { crop: Pick<Crop, 'shape' | 'fruit'>; growth: number; soil: Soil; className?: string }) {
  const r = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const c = r.current; if (!c) return; const o = new ResizeObserver(() => paintPlot(c, crop, growth, soil)); o.observe(c); return () => o.disconnect(); }, [crop, growth, soil]);
  return <canvas ref={r} className={`plot ${className}`} aria-hidden="true" />;
}
