import { describe, expect, it } from 'vitest';
import { answer, findCrop, intentOf } from '../src/lib/handbook';
import { buildPlan } from '../src/lib/advice';
import type { Field } from '../src/store/store';
import { make, TODAY } from './fixture';
const field: Field = { id: 'f', name: 'North', crop: 'wheat', sown: '2026-11-20', acres: 2, soil: 'loam', place: { name: 'Pune', lat: 18.5, lon: 73.8 }, watered: '2026-12-20', done: [] };
const now = new Date(2026, 11, 26, 9), w = make();
const ctx = (l: 'en' | 'hi' | 'mr') => ({ field, weather: w, plan: buildPlan(field, w, l, now), today: TODAY });

describe('understanding', () => {
  it.each([
    ['When should I spray?', 'spray'], ['aaj chhidkaav karu kya', 'spray'], ['आज छिड़काव कर सकता हूँ?', 'spray'], ['फवारणी कधी करू?', 'spray'], ['Will rain wash off my spray', 'spray'],
    ['कब पानी दूँ', 'water'], ['पाणी कधी द्यायचे', 'water'], ['gehu ka bhav kya hai', 'price'], ['कांद्याचा बाजारभाव', 'price'], ['कितना यूरिया डालूँ', 'fert'], ['kapus la khat kiti', 'fert'],
    ['PM Kisan ki kist kab aayegi', 'scheme'], ['पीक विमा कसा काढायचा', 'scheme'], ['tomato leaves have yellow spots', 'disease'], ['कल मौसम कैसा रहेगा', 'weather'], ['which crop should I sow now', 'sow'], ['who won the cricket match', null],
  ])('%s', (q, i) => expect(intentOf(q)).toBe(i));
  it('finds crops in any script', () => { expect(findCrop('gehu ka bhav')?.id).toBe('wheat'); expect(findCrop('कांद्याचा भाव')?.id).toBe('onion'); expect(findCrop('कापसाला खत')?.id).toBe('cotton'); expect(findCrop('will it rain on us')).toBeUndefined(); });
});
describe('answering', () => {
  it('quotes the support price from the table', () => expect(answer('wheat price', 'en', ctx('en')).text).toContain('₹2,610'));
  it('answers for the crop asked about, not only the field', () => expect(answer('सोयाबीन का भाव', 'hi', ctx('hi')).text).toContain('5,708'));
  it('says solar pumps are paused', () => expect(answer('solar pump scheme', 'en', ctx('en')).text).toMatch(/Not taking new applications/));
  it('refuses to guess', () => { const r = answer('who won the cricket match', 'en', ctx('en')); expect(r.found).toBe(false); expect(r.text).toContain('1800-180-1551'); });
  it('suggests a likely disease', () => expect(answer('tomato leaves curling and yellow', 'en', ctx('en')).text).toMatch(/curl virus/i));
  it('works with no field at all', () => expect(answer('when to spray', 'en', { field: null, plan: null, weather: null }).links).toEqual(['/fields/new']));
});
describe('plan', () => {
  it.each(['en', 'hi', 'mr'] as const)('leaves no blanks in %s', (l) => {
    const stormy = make({ day: (_, i) => ({ rain: i === 2 ? 60 : 0, pop: i === 2 ? 90 : 0, min: 12 }), hour: (_, h) => (h < 9 ? { rh: 96, temp: 12 } : { gust: 60 }) });
    const p = buildPlan(field, stormy, l, now);
    expect(p.items.length).toBeGreaterThan(4);
    for (const i of p.items) { expect(`${i.title}${i.body}${i.why ?? ''}`).not.toMatch(/\{|\}|undefined|NaN/); }
    expect(p.items[0].level).toBe(2);
  });
});
