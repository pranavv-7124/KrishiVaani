/** Languages, dates and money. No React and no storage here, so the background alert can use it too. */
export type L3 = readonly [en: string, hi: string, mr: string];
export type Lang = 'en' | 'hi' | 'mr' | 'gu' | 'pa' | 'te';
export const LANGS: { id: Lang; name: string; speech: string }[] = [
  { id: 'en', name: 'English', speech: 'en-IN' }, { id: 'hi', name: 'हिन्दी', speech: 'hi-IN' }, { id: 'mr', name: 'मराठी', speech: 'mr-IN' },
  { id: 'gu', name: 'ગુજરાતી', speech: 'gu-IN' }, { id: 'pa', name: 'ਪੰਜਾਬੀ', speech: 'pa-IN' }, { id: 'te', name: 'తెలుగు', speech: 'te-IN' },
];
/** Languages Vaani can listen, answer and speak in. The screens come in the first six. */
export const VOICE: { id: string; name: string; speech: string; english: string }[] = [
  ...LANGS.map((l, i) => ({ ...l, english: ['English', 'Hindi', 'Marathi', 'Gujarati', 'Punjabi', 'Telugu'][i] })),
  { id: 'bn', name: 'বাংলা', speech: 'bn-IN', english: 'Bengali' }, { id: 'ta', name: 'தமிழ்', speech: 'ta-IN', english: 'Tamil' },
  { id: 'kn', name: 'ಕನ್ನಡ', speech: 'kn-IN', english: 'Kannada' },
  { id: 'ml', name: 'മലയാളം', speech: 'ml-IN', english: 'Malayalam' },
];
/** English, Hindi and Marathi sit beside each other in the code. The rest live in src/locales, keyed by the English text, and load when chosen. */
const IX: Partial<Record<Lang, 0 | 1 | 2>> = { en: 0, hi: 1, mr: 2 }, BOOK: Partial<Record<Lang, Record<string, string>>> = {};
const LOAD: Partial<Record<Lang, () => Promise<{ default: Record<string, string> }>>> = { gu: () => import('../locales/gu.json'), pa: () => import('../locales/pa.json'), te: () => import('../locales/te.json') };
export async function loadLang(l: Lang): Promise<void> { const f = LOAD[l]; if (f && !BOOK[l]) BOOK[l] = (await f()).default; }
export const pick = (s: L3, lang: Lang) => { const i = IX[lang]; return i !== undefined ? s[i] : BOOK[lang]?.[s[0]] ?? s[0]; };
type Vars = Record<string, string | number>;
export const fill = (s: string, v?: Vars) => (v ? s.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? '')) : s);
export const say = (s: L3, lang: Lang, v?: Vars) => fill(pick(s, lang), v);
const LOC: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN-u-nu-latn', mr: 'mr-IN-u-nu-latn', gu: 'gu-IN-u-nu-latn', pa: 'pa-IN-u-nu-latn', te: 'te-IN-u-nu-latn' };
export const locale = (l: Lang) => LOC[l];
// Many phones carry no Punjabi month names and print "M12", so these are ours.
const PA: Record<string, string> = { Jan: 'ਜਨਵਰੀ', Feb: 'ਫ਼ਰਵਰੀ', Mar: 'ਮਾਰਚ', Apr: 'ਅਪ੍ਰੈਲ', May: 'ਮਈ', Jun: 'ਜੂਨ', Jul: 'ਜੁਲਾਈ', Aug: 'ਅਗਸਤ', Sep: 'ਸਤੰਬਰ', Oct: 'ਅਕਤੂਬਰ', Nov: 'ਨਵੰਬਰ', Dec: 'ਦਸੰਬਰ', Mon: 'ਸੋਮ', Tue: 'ਮੰਗਲ', Wed: 'ਬੁੱਧ', Thu: 'ਵੀਰ', Fri: 'ਸ਼ੁੱਕਰ', Sat: 'ਸ਼ਨੀ', Sun: 'ਐਤ' };
export const fmtDate = (d: string, l: Lang, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => {
  const at = new Date(d.slice(0, 10)), f = new Intl.DateTimeFormat(l === 'pa' ? 'en-IN' : LOC[l], { ...o, timeZone: 'UTC' });
  return l === 'pa' ? f.formatToParts(at).map((p) => (p.type === 'month' || p.type === 'weekday' ? PA[p.value.slice(0, 3)] ?? p.value : p.value)).join('') : f.format(at);
};
export const rs = (n: number) => `${n < 0 ? '-' : ''}₹${Math.abs(Math.round(n)).toLocaleString('en-IN')}`;
const PART: Record<Exclude<Lang, 'en'>, string[]> = { hi: ['सुबह', 'दोपहर', 'शाम', 'रात'], mr: ['सकाळी', 'दुपारी', 'सायंकाळी', 'रात्री'], gu: ['સવારે', 'બપોરે', 'સાંજે', 'રાત્રે'], pa: ['ਸਵੇਰੇ', 'ਦੁਪਹਿਰੇ', 'ਸ਼ਾਮ', 'ਰਾਤ'], te: ['ఉదయం', 'మధ్యాహ్నం', 'సాయంత్రం', 'రాత్రి'] };
/** "2026-12-26T16:00" to "4 pm" / "शाम 4" / "दुपारी 4". */
export function clock(t: string, l: Lang) {
  const h = Number(t.slice(11, 13)), m = t.slice(14, 16), h12 = h % 12 || 12, body = m && m !== '00' ? `${h12}:${m}` : `${h12}`;
  if (l === 'en') return `${body} ${h < 12 || h === 24 ? 'am' : 'pm'}`;
  return `${PART[l][h < 4 || h >= 20 ? 3 : h < 12 ? 0 : h < 16 ? 1 : 2]} ${body}`;
}
