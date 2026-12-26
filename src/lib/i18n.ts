import { useStore } from '../store/store';
export type L3 = readonly [en: string, hi: string, mr: string];
export type Lang = 'en' | 'hi' | 'mr';
export const LANGS: { id: Lang; name: string; speech: string }[] = [
  { id: 'en', name: 'English', speech: 'en-IN' }, { id: 'hi', name: 'हिन्दी', speech: 'hi-IN' }, { id: 'mr', name: 'मराठी', speech: 'mr-IN' },
];
/** Languages Vaani can listen, answer and speak in. The screens themselves come in the three above. */
export const VOICE: { id: string; name: string; speech: string; english: string }[] = [
  ...LANGS.map((l, i) => ({ ...l, english: ['English', 'Hindi', 'Marathi'][i] })),
  { id: 'gu', name: 'ગુજરાતી', speech: 'gu-IN', english: 'Gujarati' }, { id: 'pa', name: 'ਪੰਜਾਬੀ', speech: 'pa-IN', english: 'Punjabi' },
  { id: 'bn', name: 'বাংলা', speech: 'bn-IN', english: 'Bengali' }, { id: 'ta', name: 'தமிழ்', speech: 'ta-IN', english: 'Tamil' },
  { id: 'te', name: 'తెలుగు', speech: 'te-IN', english: 'Telugu' }, { id: 'kn', name: 'ಕನ್ನಡ', speech: 'kn-IN', english: 'Kannada' },
  { id: 'ml', name: 'മലയാളം', speech: 'ml-IN', english: 'Malayalam' },
];
const IX = { en: 0, hi: 1, mr: 2 } as const;
export const pick = (s: L3, lang: Lang) => s[IX[lang]];
type Vars = Record<string, string | number>;
export const fill = (s: string, v?: Vars) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? '')) : s);
export const say = (s: L3, lang: Lang, v?: Vars) => fill(pick(s, lang), v);
export function useT() {
  const lang = useStore((s) => s.lang);
  return { lang, t: (s: L3, v?: Vars) => say(s, lang, v) };
}
const LOC = { en: 'en-IN', hi: 'hi-IN-u-nu-latn', mr: 'mr-IN-u-nu-latn' };
export const locale = (l: Lang) => LOC[l];
export const fmtDate = (d: string, l: Lang, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => new Intl.DateTimeFormat(LOC[l], { ...o, timeZone: 'UTC' }).format(new Date(d.slice(0, 10)));
export const rs = (n: number) => `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
/** "2026-12-26T16:00" to "4 pm" / "शाम 4" / "दुपारी 4". */
export function clock(t: string, l: Lang) {
  const h = Number(t.slice(11, 13)), m = t.slice(14, 16), h12 = h % 12 || 12, body = m && m !== '00' ? `${h12}:${m}` : `${h12}`;
  if (l === 'en') return `${body} ${h < 12 || h === 24 ? 'am' : 'pm'}`;
  const part = h < 4 ? ['रात', 'रात्री'] : h < 12 ? ['सुबह', 'सकाळी'] : h < 16 ? ['दोपहर', 'दुपारी'] : h < 20 ? ['शाम', 'सायंकाळी'] : ['रात', 'रात्री'];
  return `${part[l === 'hi' ? 0 : 1]} ${body}`;
}
