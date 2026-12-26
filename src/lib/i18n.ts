import { useStore } from '../store/store';
import { say, type L3 } from './text';
export * from './text';
export function useT() {
  const lang = useStore((s) => s.lang);
  return { lang, t: (s: L3, v?: Record<string, string | number>) => say(s, lang, v) };
}
