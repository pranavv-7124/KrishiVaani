import { useEffect } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useRouteError, type LinkProps } from 'react-router';
import { useT, type L3 } from '../lib/i18n';
import { cloudOn } from '../lib/cloud';
import { useStore } from '../store/store';
import { Art } from './art';
import { Toaster } from './bits';

const NAV: { to: string; ic: string; name: L3; mic?: boolean }[] = [
  { to: '/', ic: 'today', name: ['Today', 'आज', 'आज'] }, { to: '/fields', ic: 'field', name: ['Fields', 'खेत', 'शेत'] },
  { to: '/ask', ic: 'mic', name: ['Ask Vaani', 'वाणी से पूछें', 'वाणीला विचारा'], mic: true }, { to: '/leaf', ic: 'leaf', name: ['Leaf doctor', 'पत्ती डॉक्टर', 'पान डॉक्टर'] },
  { to: '/more', ic: 'more', name: ['More', 'और', 'आणखी'] },
];
const WIDE: typeof NAV = [
  { to: '/market', ic: 'market', name: ['Market', 'मंडी', 'बाजार'] }, { to: '/schemes', ic: 'scheme', name: ['Schemes', 'योजनाएँ', 'योजना'] },
  { to: '/tools', ic: 'tools', name: ['Calculators', 'कैलकुलेटर', 'गणकयंत्रे'] }, { to: '/animals', ic: 'cow', name: ['Animals', 'पशु', 'जनावरे'] },
  ...(cloudOn ? [{ to: '/nearby', ic: 'map', name: ['Disease near you', 'आसपास के रोग', 'जवळचे रोग'] as L3 }, { to: '/hire', ic: 'field', name: ['Hire machines', 'मशीन किराये पर', 'यंत्रे भाड्याने'] as L3 }] : []),
  { to: '/help', ic: 'phone', name: ['Helplines', 'हेल्पलाइन', 'हेल्पलाइन'] }, { to: '/settings', ic: 'set', name: ['Settings', 'सेटिंग', 'सेटिंग'] },
];
export const MORE = WIDE;
const ORDER = ['/', '/fields', '/ask', '/leaf', '/more', '/market', '/schemes', '/tools', '/animals', '/nearby', '/hire', '/help', '/settings'];
const rank = (p: string) => { const i = ORDER.findIndex((o) => o !== '/' && p.startsWith(o)); return i < 0 ? 0 : i + (p.split('/').length > 2 ? 0.5 : 0); };

/** Tells the page transition which way to travel, and where the microphone is, so Vaani can open out of it. */
export function aim(from: string, to: string, el?: Element) {
  const r = document.documentElement; r.style.setProperty('--dir', rank(to) >= rank(from) ? '1' : '-1');
  if (to.startsWith('/ask') && el) { const b = (el.querySelector('i') ?? el).getBoundingClientRect(); r.style.setProperty('--mx', `${b.x + b.width / 2}px`); r.style.setProperty('--my', `${b.y + b.height / 2}px`); r.dataset.go = 'mic'; } else delete r.dataset.go;
}
export function Go({ to, onClick, ...p }: LinkProps & { to: string }) {
  const at = useLocation().pathname;
  return <Link to={to} viewTransition {...p} onClick={(e) => { aim(at, to, e.currentTarget); onClick?.(e); }} />;
}

export function useLook() {
  const { look, lang } = useStore();
  useEffect(() => {
    const go = () => { const h = new Date().getHours(); document.documentElement.dataset.look = look === 'night' || (look === 'sky' && (h >= 19 || h < 6)) ? 'night' : 'day'; };
    go(); document.documentElement.lang = lang; const id = setInterval(go, 60_000); return () => clearInterval(id);
  }, [look, lang]);
}

export function Shell() {
  const { t } = useT(), at = useLocation().pathname; useLook();
  const item = (n: (typeof NAV)[0], wide = false) => <NavLink key={n.to} to={n.to} end={n.to === '/'} viewTransition onClick={(e) => aim(at, n.to, e.currentTarget)} className={({ isActive }) => `${n.mic ? 'mic ' : ''}${wide ? 'wide ' : ''}${n.to === '/more' ? 'narrow ' : ''}${isActive || (n.to === '/more' && WIDE.some((w) => at.startsWith(w.to))) ? 'active' : ''}`}>{n.mic ? <i><Art n="mic" /></i> : <Art n={n.ic} />}<span>{t(n.name)}</span></NavLink>;
  return <div className="shell">
    <main><Outlet /></main>
    <nav className="dock" aria-label={t(['Main', 'मुख्य', 'मुख्य'])}><Go to="/" className="brand num"><img src="/icon.svg" alt="" width="38" height="38" />KrishiVaani</Go>{NAV.map((n) => item(n))}{WIDE.map((n) => item(n, true))}</nav>
    <Toaster undoLabel={t(['Undo', 'वापस लाएँ', 'परत आणा'])} /><ScrollRestoration />
  </div>;
}

export function Broken() {
  const { t } = useT(), e = useRouteError(); useEffect(() => console.error(e), [e]);
  return <div className="page slim"><header><h1>{t(['This screen did not load', 'यह स्क्रीन नहीं खुली', 'ही स्क्रीन उघडली नाही'])}</h1><p>{t(['Your fields and records are safe on this phone. Check the connection, then load it again.', 'आपके खेत और हिसाब इस फ़ोन में सुरक्षित हैं। इंटरनेट देखें, फिर दोबारा खोलें।', 'तुमची शेते आणि हिशोब या फोनमध्ये सुरक्षित आहेत. इंटरनेट तपासा आणि पुन्हा उघडा.'])}</p></header><button className="btn" onClick={() => location.reload()}>{t(['Load again', 'दोबारा खोलें', 'पुन्हा उघडा'])}</button></div>;
}
