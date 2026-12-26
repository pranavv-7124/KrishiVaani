import { describe, expect, it } from 'vitest';
import { CROPS, cropById, duration } from '../src/data/crops';
import * as A from '../src/lib/agro';
import { make, TODAY } from './fixture';
const wheat = cropById('wheat'), potato = cropById('potato');

describe('dates', () => {
  it('uses the local calendar day, not UTC', () => { expect(A.isoDay(new Date(2026, 11, 26, 2, 0))).toBe('2026-12-26'); });
  it('adds across a year end', () => { expect(A.addDays('2026-12-30', 3)).toBe('2027-01-02'); });
});
describe('growth', () => {
  it('walks through the stages', () => {
    expect(A.stageAt(wheat, 5).stage).toBe('ini'); expect(A.stageAt(wheat, 30).stage).toBe('dev');
    expect(A.stageAt(wheat, 60).stage).toBe('mid'); expect(A.stageAt(wheat, 100).stage).toBe('late'); expect(A.stageAt(wheat, 130).done).toBe(true);
  });
  it('Kc is continuous and peaks mid season', () => {
    for (const c of CROPS) for (let d = 0; d < duration(c); d++) expect(Math.abs(A.kcAt(c, d + 1) - A.kcAt(c, d))).toBeLessThan(0.08);
    expect(A.kcAt(wheat, 60)).toBe(1.15);
  });
  it('every nitrogen split adds up to the whole dose', () => { for (const c of CROPS) expect(c.split.basal + c.split.top.reduce((a, t) => a + t[1], 0), c.id).toBeCloseTo(1, 5); });
});
describe('spraying', () => {
  it('is good on a calm, mild, dry day and never in the dark', () => {
    const l = A.sprayDay(make(), TODAY);
    expect(l[10].rating).toBe('good'); expect(l[2]).toMatchObject({ rating: 'no', why: 'dark' }); expect(l[21].why).toBe('dark');
  });
  it('refuses wind, and rain that would wash it off', () => {
    expect(A.sprayDay(make({ hour: () => ({ wind: 19 }) }), TODAY)[10]).toMatchObject({ rating: 'no', why: 'wind' });
    const l = A.sprayDay(make({ hour: (_, h) => (h === 14 ? { rain: 3, pop: 80 } : {}) }), TODAY);
    expect(l[9]).toMatchObject({ rating: 'no', why: 'rainSoon' }); expect(l[14].why).toBe('rain'); expect(l[16].rating).toBe('good');
  });
  it('finds the longest good run after now', () => {
    const l = A.sprayDay(make({ hour: (_, h) => (h >= 11 && h <= 15 ? { wind: 18 } : {}) }), TODAY);
    expect(A.bestWindow(l)).toMatchObject({ start: `${TODAY}T07:00`, end: `${TODAY}T11:00`, rating: 'good' });
    expect(A.bestWindow(l, `${TODAY}T12:00`)?.start).toBe(`${TODAY}T16:00`);
    expect(A.bestWindow(A.sprayDay(make({ hour: () => ({ wind: 30 }) }), TODAY))).toBeNull();
  });
});
describe('water', () => {
  it('counts from the last watering', () => {
    const w = A.waterBalance(make(), wheat, 'loam', '2026-11-10', '2026-12-20', TODAY);
    expect(w.known).toBe(true);
    let mm = 0; for (let i = 1; i <= 6; i++) mm += A.kcAt(wheat, A.daysBetween('2026-11-10', A.addDays('2026-12-20', i))) * 4;
    expect(w.deficit).toBeCloseTo(mm, 5);
  });
  it('sandy soil needs water sooner than black soil', () => {
    const f = (s: 'sandy' | 'black') => A.waterBalance(make({ day: () => ({ et0: 6 }) }), potato, s, '2026-11-10', '2026-12-23', TODAY).due;
    expect(f('sandy')).toBe(0); expect(f('black') ?? 99).toBeGreaterThan(0);
  });
  it('soaking rain refills the soil, drizzle does not', () => {
    const f = (mm: number) => A.waterBalance(make({ day: (d) => (d === TODAY ? { rain: mm } : {}) }), wheat, 'loam', '2026-11-10', '2026-12-16', TODAY).deficit;
    expect(f(80)).toBe(0); expect(f(2)).toBeCloseTo(f(0), 5);
  });
  it('says wait when likely rain is near', () => {
    const dry = { day: (_: string, i: number) => ({ et0: 6, ...(i === 1 ? { rain: 60, pop: 90 } : {}) }) };
    expect(A.waterBalance(make(dry), potato, 'sandy', '2026-11-10', '2026-12-20', TODAY).waitForRain).toBe(true);
  });
  it('admits it is guessing when no watering is logged', () => { expect(A.waterBalance(make(), wheat, 'loam', '2026-10-20', undefined, TODAY).known).toBe(false); });
});
describe('disease weather', () => {
  const humid = make({ hour: (_, h) => (h < 9 ? { rh: 95, temp: 14 } : {}) });
  it('flags late blight after two wet nights', () => { expect(A.diseaseRisks(humid, potato, 'mid', TODAY)[0]).toMatchObject({ id: 'lateBlight', level: 2 }); });
  it('stays quiet when dry, or below 10 C', () => {
    expect(A.diseaseRisks(make(), potato, 'mid', TODAY)).toEqual([]);
    expect(A.diseaseRisks(make({ hour: () => ({ rh: 95, temp: 9 }), day: () => ({ min: 6 }) }), potato, 'mid', TODAY)).toEqual([]);
  });
});
describe('money and inputs', () => {
  it('fertiliser supplies exactly what was asked', () => {
    const b = A.fertiliser(120, 60, 40);
    expect(b.kg.urea * 0.46 + b.kg.dap * 0.18).toBeCloseTo(120); expect(b.kg.dap * 0.46).toBeCloseTo(60); expect(b.kg.mop * 0.6).toBeCloseTo(40);
  });
  it('a higher price far away can pay less', () => {
    const near = A.netSale({ price: 2400, qty: 20, km: 10, perKm: 30, loading: 15, feePct: 1 }), far = A.netSale({ price: 2500, qty: 20, km: 90, perKm: 30, loading: 15, feePct: 1 });
    expect(near.net).toBeGreaterThan(far.net); expect(near.net).toBe(48000 - 300 - 300 - 480);
  });
  it('calendar runs in order from sowing to harvest', () => {
    for (const c of CROPS) { const t = A.calendar(c, '2026-11-10'); expect(t[0].kind).toBe('basal'); expect(t.at(-1)!.kind).toBe('harvest'); }
  });
});
