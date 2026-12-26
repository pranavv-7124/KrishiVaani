import type { Weather, Hour, Day } from '../src/lib/weather';
import { addDays } from '../src/lib/agro';
export const TODAY = '2026-12-26';
export function make(over: { hour?: (d: string, h: number) => Partial<Hour>; day?: (d: string, i: number) => Partial<Day>; past?: number } = {}): Weather {
  const past = over.past ?? 21, days: Day[] = [], hours: Hour[] = [];
  for (let i = -past; i < 7; i++) {
    const d = addDays(TODAY, i);
    days.push({ d, max: 28, min: 12, rain: 0, pop: 0, et0: 4, sunrise: `${d}T07:05`, sunset: `${d}T18:02`, code: 0, ...over.day?.(d, i) });
    for (let h = 0; h < 24; h++) hours.push({ t: `${d}T${String(h).padStart(2, '0')}:00`, temp: 24, rh: 55, pop: 0, rain: 0, wind: 6, gust: 10, code: 0, ...over.hour?.(d, h) });
  }
  return { at: 0, tz: 'Asia/Kolkata', now: { t: `${TODAY}T09:00`, temp: 24, rh: 55, rain: 0, wind: 6, code: 0, isDay: true }, hours, days };
}
