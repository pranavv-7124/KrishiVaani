/**
 * The decision engine: turns a forecast and a field into plain advice.
 * Pure functions, no network, no language. Text is attached later by lib/advice.ts.
 */
import { SOILS, duration, type Crop, type Soil, type Stage } from '../data/crops';
import type { Hour, Weather } from './weather';

export const DAY = 86_400_000;
export const ACRE_LITRES_PER_MM = 4047;
/** Calendar date in the device's zone. toISOString() would give yesterday in India before 05:30. */
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / DAY);
export const addDays = (d: string, n: number) => new Date(Date.parse(d.slice(0, 10)) + n * DAY).toISOString().slice(0, 10);

/* ---------- growth ---------- */
export function stageAt(c: Crop, das: number): { stage: Stage; progress: number; done: boolean } {
  const total = duration(c);
  let left = das;
  const names: Stage[] = ['ini', 'dev', 'mid', 'late'];
  for (let i = 0; i < 4; i++) {
    if (left < c.days[i]) return { stage: names[i], progress: Math.max(0, das / total), done: false };
    left -= c.days[i];
  }
  return { stage: 'late', progress: 1, done: true };
}

export function kcAt(c: Crop, das: number): number {
  const [i, d, m, l] = c.days, [a, b, e] = c.kc;
  if (das <= i) return a;
  if (das <= i + d) return a + ((b - a) * (das - i)) / d;
  if (das <= i + d + m) return b;
  return b + (e - b) * Math.min(1, (das - i - d - m) / l);
}

/* ---------- spraying ---------- */
export type SprayReason = 'wind' | 'still' | 'rain' | 'rainSoon' | 'hot' | 'dry' | 'dark';
export type Rating = 'good' | 'care' | 'no';
export interface SprayHour { t: string; rating: Rating; why?: SprayReason }

/** One hour, judged with the six hours after it: a spray needs time to dry in. */
export function rateSpray(hours: Hour[], i: number, sunrise: string, sunset: string): SprayHour {
  const h = hours[i], next = hours.slice(i + 1, i + 7), t = h.t;
  const no = (why: SprayReason): SprayHour => ({ t, rating: 'no', why });
  const care = (why: SprayReason): SprayHour => ({ t, rating: 'care', why });
  if (t < sunrise.slice(0, 13) || t > sunset) return no('dark');
  if (h.rain > 0.1 || h.pop >= 60) return no('rain');
  if (next.some((x) => x.rain >= 0.5 && x.pop >= 40) || next.some((x) => x.pop >= 70)) return no('rainSoon');
  if (h.wind > 15 || h.gust > 28) return no('wind');
  if (h.temp > 35) return no('hot');
  if (h.wind > 11) return care('wind');
  if (h.wind < 2.5) return care('still');
  if (h.temp > 30) return care('hot');
  if (h.rh < 35) return care('dry');
  if (next.some((x) => x.pop >= 45)) return care('rainSoon');
  return { t, rating: 'good' };
}

export function sprayDay(w: Weather, day: string): SprayHour[] {
  const d = w.days.find((x) => x.d === day);
  if (!d) return [];
  return w.hours.flatMap((h, i) => (h.t.startsWith(day) ? [rateSpray(w.hours, i, d.sunrise, d.sunset)] : []));
}

/** Longest run of hours with the best rating, from `from` onward. */
export function bestWindow(list: SprayHour[], from = ''): { start: string; end: string; rating: Rating; why?: SprayReason } | null {
  for (const want of ['good', 'care'] as const) {
    let best: SprayHour[] = [], run: SprayHour[] = [];
    for (const h of list) {
      if (h.t >= from && (h.rating === want || (want === 'care' && h.rating === 'good'))) { run.push(h); if (run.length > best.length) best = [...run]; }
      else run = [];
    }
    if (best.length >= 2) {
      const end = best[best.length - 1].t;
      return { start: best[0].t, end: `${end.slice(0, 11)}${String(Number(end.slice(11, 13)) + 1).padStart(2, '0')}:00`, rating: want, why: best.find((b) => b.why)?.why };
    }
  }
  return null;
}

/* ---------- water ---------- */
export interface Water {
  /** mm missing from the root zone today */ deficit: number;
  /** mm that can go missing before the crop suffers */ limit: number;
  /** whole days until the limit is crossed; 0 is today, null is not this week */ due: number | null;
  /** mm to give back, at 80% field efficiency */ give: number;
  rainAhead: number;
  /** true when we started from a watering or a soaking rain rather than a guess */ known: boolean;
  /** true when rain in the next two days should cover the need */ waitForRain: boolean;
}

/** Daily soil water balance after FAO-56: deficit grows by Kc x ET0, shrinks by rain. */
export function waterBalance(w: Weather, c: Crop, soil: Soil, sown: string, lastWatered: string | undefined, today: string): Water {
  const s = SOILS.find((x) => x.id === soil)!;
  const lim = (das: number) => {
    const full = c.days[0] + c.days[1];
    const root = 0.25 + (Math.max(0.25, c.root) - 0.25) * Math.min(1, Math.max(0, das) / full);
    return s.taw * root * c.p;
  };
  const eff = (mm: number) => (mm < 4 ? 0 : mm * 0.8);
  const start = lastWatered && lastWatered > sown ? lastWatered : sown;
  let deficit = 0, known = start >= w.days[0].d;
  const past = w.days.filter((d) => d.d <= today);
  if (!known) deficit = lim(daysBetween(sown, past[0].d)) * 0.5;
  for (const d of past) {
    if (d.d < start) continue;
    const das = daysBetween(sown, d.d);
    deficit += kcAt(c, das) * d.et0 - eff(d.rain);
    if (deficit <= 0) { deficit = 0; if (d.rain > 10) known = true; }
    if (d.d === lastWatered) deficit = 0;
  }
  const das0 = daysBetween(sown, today), limit = lim(das0);
  let due: number | null = deficit >= limit ? 0 : null, run = deficit;
  const ahead = w.days.filter((d) => d.d > today);
  for (let i = 0; i < ahead.length && due === null; i++) {
    run = Math.max(0, run + kcAt(c, das0 + i + 1) * ahead[i].et0 - eff(ahead[i].rain) * (ahead[i].pop / 100 || 0));
    if (run >= limit) due = i + 1;
  }
  const near = ahead.slice(0, 2).reduce((a, d) => a + (d.pop >= 60 ? eff(d.rain) : 0), 0);
  return { deficit, limit, due, give: Math.max(deficit, limit * 0.6) / 0.8, rainAhead: ahead.slice(0, 3).reduce((a, d) => a + d.rain, 0), known, waitForRain: due !== null && due <= 2 && near >= deficit * 0.6 && near > 0 };
}

/* ---------- disease weather ---------- */
export type RiskId = 'lateBlight' | 'yellowRust' | 'riceBlast' | 'grapeDowny' | 'powdery' | 'leafSpot';
export interface Risk { id: RiskId; level: 1 | 2; hours: number; tmin: number; tmax: number }

const RULES: { id: RiskId; crops: string[]; lo: number; hi: number; rh: number; hrs: number; stages?: Stage[] }[] = [
  // Hutton criteria: two days running, minimum 10 C or more, six hours or more at 90% humidity.
  { id: 'lateBlight', crops: ['potato', 'tomato'], lo: 10, hi: 26, rh: 90, hrs: 6 },
  { id: 'yellowRust', crops: ['wheat'], lo: 5, hi: 18, rh: 88, hrs: 7, stages: ['dev', 'mid'] },
  { id: 'riceBlast', crops: ['rice'], lo: 18, hi: 29, rh: 90, hrs: 9, stages: ['dev', 'mid'] },
  { id: 'grapeDowny', crops: ['grapes'], lo: 13, hi: 28, rh: 90, hrs: 6 },
  { id: 'leafSpot', crops: ['soybean', 'groundnut', 'cotton', 'chilli', 'onion', 'maize'], lo: 18, hi: 30, rh: 90, hrs: 10 },
];

export function diseaseRisks(w: Weather, c: Crop, stage: Stage, today: string): Risk[] {
  const days = w.days.filter((d) => d.d >= addDays(today, -1) && d.d <= addDays(today, 2)).map((d) => ({ ...d, hrs: w.hours.filter((h) => h.t.startsWith(d.d)) }));
  const out: Risk[] = [];
  for (const r of RULES) {
    if (!r.crops.includes(c.id) || (r.stages && !r.stages.includes(stage))) continue;
    const wet = days.map((d) => d.hrs.filter((h) => h.rh >= r.rh && h.temp >= r.lo && h.temp <= r.hi).length);
    const ok = days.map((d, i) => d.min >= r.lo && wet[i] >= r.hrs);
    let streak = 0, max = 0;
    ok.forEach((x) => { streak = x ? streak + 1 : 0; max = Math.max(max, streak); });
    if (max >= 1) {
      // Report the temperature during the damp hours, which is what the fungus feels.
      const damp = days.filter((_, i) => ok[i]).flatMap((d) => d.hrs.filter((h) => h.rh >= r.rh && h.temp >= r.lo && h.temp <= r.hi)).map((h) => h.temp);
      out.push({ id: r.id, level: max >= 2 ? 2 : 1, hours: Math.max(...wet), tmin: Math.min(...damp), tmax: Math.max(...damp) });
    }
  }
  return out;
}

/* ---------- hazards ---------- */
export type Hazard = { id: 'heavyRain' | 'heat' | 'frost' | 'gale'; day: string; value: number };
export function hazards(w: Weather, today: string): Hazard[] {
  const out: Hazard[] = [], seen = new Set<string>();
  const push = (h: Hazard) => { if (!seen.has(h.id)) { seen.add(h.id); out.push(h); } };
  for (const d of w.days.filter((x) => x.d >= today && x.d <= addDays(today, 4))) {
    if (d.rain >= 35 && d.pop >= 40) push({ id: 'heavyRain', day: d.d, value: d.rain });
    if (d.max >= 40) push({ id: 'heat', day: d.d, value: d.max });
    if (d.min <= 3) push({ id: 'frost', day: d.d, value: d.min });
    const g = Math.max(0, ...w.hours.filter((h) => h.t.startsWith(d.d)).map((h) => h.gust));
    if (g >= 55) push({ id: 'gale', day: d.d, value: g });
  }
  return out;
}

/* ---------- season calendar ---------- */
export type TaskKind = 'basal' | 'weed1' | 'weed2' | 'top' | 'critical' | 'scout' | 'harvest';
export interface Task { id: string; kind: TaskKind; day: number; date: string; n?: number; index?: number }

export function calendar(c: Crop, sown: string): Task[] {
  const T: Omit<Task, 'date'>[] = [{ id: 'basal', kind: 'basal', day: 0, n: c.split.basal }];
  T.push({ id: 'weed1', kind: 'weed1', day: 20 });
  if (duration(c) > 90) T.push({ id: 'weed2', kind: 'weed2', day: 40 });
  c.split.top.forEach(([day, n], i) => T.push({ id: `top${i}`, kind: 'top', day, n, index: i }));
  c.critical.forEach((k, i) => T.push({ id: `crit${i}`, kind: 'critical', day: k.day, index: i }));
  T.push({ id: 'scout', kind: 'scout', day: c.days[0] + c.days[1] });
  T.push({ id: 'harvest', kind: 'harvest', day: duration(c) });
  return T.sort((a, b) => a.day - b.day).map((t) => ({ ...t, date: addDays(sown, t.day) }));
}

/* ---------- fertiliser ---------- */
export interface Bags { urea: number; dap: number; mop: number; /** kg */ kg: { urea: number; dap: number; mop: number } }
/** Kilograms of urea (46-0-0), DAP (18-46-0) and MOP (0-0-60) that supply N, P2O5 and K2O in kg. */
export function fertiliser(n: number, p: number, k: number): Bags {
  const dap = p / 0.46, urea = Math.max(0, (n - dap * 0.18) / 0.46), mop = k / 0.6;
  return { urea: urea / 45, dap: dap / 50, mop: mop / 50, kg: { urea, dap, mop } };
}
export const HA_PER_ACRE = 0.4047;

/* ---------- selling ---------- */
export interface Sale { price: number; qty: number; km: number; perKm: number; loading: number; feePct: number }
export function netSale(s: Sale) {
  const gross = s.price * s.qty, transport = s.km * s.perKm, handling = s.loading * s.qty, fee = (gross * s.feePct) / 100;
  const net = gross - transport - handling - fee;
  return { gross, transport, handling, fee, net, perQtl: s.qty > 0 ? net / s.qty : 0 };
}

/* ---------- land ---------- */
/** Square metres in one unit. Bigha differs by state, so each is named. */
export const LAND = {
  acre: 4046.86, hectare: 10000, guntha: 101.17, bighaUP: 2529.3, bighaRJ: 2529.3, bighaWB: 1337.8, bighaGJ: 1618.7, kanal: 505.86, cent: 40.47,
} as const;

/* ---------- soil health card ---------- */
export type Level = 'low' | 'medium' | 'high';
/** Standard Indian soil-test bands, kg per hectare of available nutrient. */
const BAND = { n: [280, 560], p: [10, 25], k: [108, 280] } as const;
export const soilLevel = (what: keyof typeof BAND, v: number): Level => (v < BAND[what][0] ? 'low' : v <= BAND[what][1] ? 'medium' : 'high');
/** The usual rule: a quarter more where the soil is low, a quarter less where it is high. */
export function npkFor(c: Crop, s?: { n: number; p: number; k: number }): [number, number, number] {
  if (!s) return [...c.npk];
  const f = { low: 1.25, medium: 1, high: 0.75 };
  return [c.npk[0] * f[soilLevel('n', s.n)], c.npk[1] * f[soilLevel('p', s.p)], c.npk[2] * f[soilLevel('k', s.k)]];
}

/* ---------- crop insurance ---------- */
/** Hours left of the 72 in which crop damage must be reported. */
export const hoursLeft = (damagedAt: string, now = Date.now()) => 72 - (now - Date.parse(damagedAt)) / 3_600_000;

/* ---------- animals ---------- */
export const GESTATION = { cow: 283, buffalo: 310, goat: 150 } as const;
