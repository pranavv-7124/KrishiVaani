import { describe, expect, it } from 'vitest';
import { CROPS } from '../src/data/crops';
import { ACT, DISEASES, SYMPTOMS } from '../src/data/diseases';
import { MSP } from '../src/data/msp';
import { SCHEMES } from '../src/data/schemes';
import { pack, unpack } from '../src/lib/backup';

/** Walks any value and returns every [en, hi, mr] text inside it. */
const texts = (v: unknown, out: string[][] = []): string[][] => {
  if (Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === 'string')) out.push(v as string[]);
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => texts(x, out));
  return out;
};
describe('content', () => {
  it('every text exists in all three languages, and Hindi and Marathi are in Devanagari', () => {
    const all = texts([CROPS.map(({ aka: _, ...c }) => c), DISEASES.map(({ now: _n, later: _l, tags: _t, ...d }) => d), ACT, SYMPTOMS, MSP, SCHEMES]); expect(all.length).toBeGreaterThan(250);
    for (const [en, hi, mr] of all) { expect(en, hi).toBeTruthy(); expect(hi, en).toMatch(/[\u0900-\u097f]/); expect(mr, en).toMatch(/[\u0900-\u097f]/); }
  });
  it('never recommends antibiotics or banned pesticides', () => {
    for (const [en] of texts(ACT)) if (!/do not use streptomycin/i.test(en)) expect(en).not.toMatch(/streptomycin|tetracycline|carbofuran|monocrotophos|endosulfan|phorate/i);
  });
  it('every crop has problems on file', () => { for (const c of CROPS) expect(DISEASES.some((d) => d.crop === c.id && d.urgency > 0), c.id).toBe(true); });
  it('every MSP link points somewhere', () => { for (const c of CROPS) if (c.msp) expect(MSP.some((m) => m.id === c.msp), c.id).toBe(true); });
});
describe('backup', () => {
  const f = { id: 'a', name: 'N', crop: 'wheat' as const, sown: '2026-11-10', acres: 1, soil: 'loam' as const, place: { name: 'P', lat: 1, lon: 2 }, done: [] };
  it('round-trips', () => { const s = { fields: [f], claims: [], ledger: [{ id: 'e', field: 'a', date: '2026-11-11', kind: 'cost' as const, what: 'seed', amount: 5 }], scans: [] }; expect(unpack(pack(s))).toEqual(s); });
  it('refuses other files and drops broken rows', () => {
    expect(unpack('{"a":1}')).toBeNull(); expect(unpack('nope')).toBeNull();
    expect(unpack(JSON.stringify({ app: 'krishivaani', fields: [f, { ...f, crop: 'moon' }], scans: [{ at: 1, disease: 'x', thumb: 'javascript:1' }] }))).toEqual({ fields: [f], ledger: [], scans: [], claims: [] });
  });
});
