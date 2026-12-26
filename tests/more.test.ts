import { PGlite } from '@electric-sql/pglite';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { cropById } from '../src/data/crops';
import { findCrop, intentOf } from '../src/lib/handbook';
import { toIcs } from '../src/lib/calendar';
import * as A from '../src/lib/agro';
import { utm, weakest } from '../src/lib/satellite';
import { flat, merge, stable, type Data, type Row } from '../src/lib/sync';
import type { Field } from '../src/store/store';

const field = (id: string, name = id): Field => ({ id, name, crop: 'wheat', sown: '2026-11-20', acres: 2, soil: 'loam', place: { name: 'Pune', lat: 18.52, lon: 73.86 }, done: [] });
const data = (...f: Field[]): Data => ({ fields: f, ledger: [], scans: [], claims: [] });
const row = (f: Field, deleted = false): Row => ({ kind: 'field', id: f.id, data: deleted ? {} : f, deleted });
const base = (d: Data) => Object.fromEntries([...flat(d)].map(([k, r]) => [k, stable(r.data)]));

describe('sync', () => {
  it('sends new and edited items, and nothing the second time', () => { const d = data(field('a')), one = merge(d, {}, []); expect(one.push).toHaveLength(1); expect(merge(one.data, one.base, []).push).toEqual([]); });
  it('takes items from another phone', () => { const o = merge(data(field('a')), base(data(field('a'))), [row(field('b'))]); expect(o.data.fields.map((f) => f.id)).toEqual(['a', 'b']); expect(o.push).toEqual([]); });
  it('sends a removal, and does not bring the item back', () => { const o = merge(data(), base(data(field('a'))), [row(field('a'))]); expect(o.data.fields).toEqual([]); expect(o.push).toMatchObject([{ id: 'a', deleted: true }]); });
  it('removes what was removed elsewhere, but keeps an edit made here', () => {
    const b = base(data(field('a'))); expect(merge(data(field('a')), b, [row(field('a'), true)]).data.fields).toEqual([]);
    expect(merge(data(field('a', 'New name')), b, [row(field('a'), true)]).push[0]).toMatchObject({ id: 'a', deleted: false });
  });
  it('never uploads the sample farm', () => expect(merge(data({ ...field('s'), sample: true }), {}, []).push).toEqual([]));
  it('ignores the key order a database returns', () => { const f = field('a'), shuffled = Object.fromEntries(Object.entries(f).reverse()) as unknown as Field; const o = merge(data(f), {}, [row(shuffled)]); const p = merge(o.data, base(data(shuffled)), []); expect(p.push).toEqual([]); });
});
describe('satellite', () => {
  it('converts to UTM within a metre', () => { for (const [z, la, lo, e, n] of [[43, 19.997, 73.79, 373418.019, 2211606.457], [44, 26.8467, 80.9462, 494655.003, 2969457.175], [43, 30.9, 75.85, 581232.125, 3418828.957]]) { const [E, N] = utm(la, lo, z); expect(Math.abs(E - e)).toBeLessThan(1); expect(Math.abs(N - n)).toBeLessThan(1); } });
  it('finds the weak corner and stays quiet on an even field', () => { const px = new Float32Array(100).fill(0.6); expect(weakest({ date: '', mean: 0.6, cloud: 0, size: 10, px })).toBeNull(); for (let y = 5; y < 10; y++) for (let x = 0; x < 5; x++) px[y * 10 + x] = 0.35; expect(weakest({ date: '', mean: 0.5, cloud: 0, size: 10, px })?.corner).toBe('sw'); });
});
describe('soil card, claims, calendar', () => {
  it('moves the dose a quarter by soil level', () => { const w = cropById('wheat'); expect(A.npkFor(w)).toEqual([120, 60, 40]); expect(A.npkFor(w, { n: 200, p: 30, k: 200 })).toEqual([150, 45, 40]); });
  it('counts down 72 hours', () => { const at = Date.parse('2026-12-26T10:00'); expect(A.hoursLeft('2026-12-26T10:00', at)).toBe(72); expect(A.hoursLeft('2026-12-26T10:00', at + 73 * 3.6e6)).toBe(-1); });
  it('writes a calendar with short lines, no broken letters and only future jobs', () => {
    const s = toIcs({ ...field('a', 'नदी, वाला'), done: ['top1'] }, 'hi', new Date(2026, 11, 26)), enc = new TextEncoder();
    for (const l of s.split('\r\n')) expect(enc.encode(l).length).toBeLessThanOrEqual(75);
    const open = s.replace(/\r\n /g, ''); expect(open).toContain('नदी\\, वाला'); expect(open).not.toContain('\uFFFD'); expect(open).not.toContain('a-top1@'); expect(open).not.toContain('a-basal@'); expect(open).toContain('a-harvest@');
  });
});
describe('more languages', () => {
  it.each([['ઘઉંનો ભાવ', 'price', 'wheat'], ['ਕਣਕ ਨੂੰ ਪਾਣੀ ਕਦੋਂ', 'water', 'wheat'], ['పత్తికి ఎరువు ఎంత', 'fert', 'cotton'], ['આજે છંટકાવ કરું?', 'spray', undefined], ['వేరుశనగ ధర', 'price', 'groundnut']])('%s', (q, i, c) => { expect(intentOf(q)).toBe(i); expect(findCrop(q)?.id).toBe(c); });
});

describe('database rules', () => {
  let db: PGlite; const A1 = '00000000-0000-0000-0000-0000000000a1', B1 = '00000000-0000-0000-0000-0000000000b1';
  const as = async <T,>(user: string | null, f: () => Promise<T>) => { await db.exec(`reset role; select set_config('app.uid', '${user ?? ''}', false); set role ${user ? 'authenticated' : 'anon'};`); try { return await f(); } finally { await db.exec('reset role'); } };
  beforeAll(async () => {
    db = new PGlite(); await db.exec(`create schema auth; create table auth.users (id uuid primary key); create role anon; create role authenticated; create role service_role; grant usage on schema public, auth to anon, authenticated, service_role;
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid', true), '')::uuid $$; alter default privileges in schema public revoke execute on functions from public;`);
    await db.exec(readFileSync('supabase/migrations/20261226000000_krishivaani.sql', 'utf8'));
    for (let i = 1; i <= 9; i++) await db.exec(`insert into auth.users values ('00000000-0000-0000-0000-0000000000a${i}'), ('00000000-0000-0000-0000-0000000000b${i}')`);
  }, 60_000);
  it('keeps each farmer’s records private', async () => {
    await as(A1, () => db.query(`insert into kv_records (kind, id, data) values ('field', 'x', '{"a":1}')`));
    expect((await as(B1, () => db.query('select * from kv_records'))).rows).toEqual([]);
    await expect(as(B1, () => db.query(`insert into kv_records (user_id, kind, id, data) values ('${A1}', 'field', 'y', '{}')`))).rejects.toThrow(/row-level security/);
    await expect(as(null, () => db.query('select * from kv_records'))).rejects.toThrow(/permission denied/);
  });
  it('rounds the place, counts farmers once and hides who reported', async () => {
    for (const u of [A1, A1, B1]) await as(u, () => db.query(`select kv_report('wheat', 'wheat_yellow_rust', 19.9971, 73.7912)`));
    const r = await as(B1, () => db.query<Record<string, unknown>>('select * from kv_nearby(20.0, 73.8)')); expect(r.rows).toHaveLength(1); expect(r.rows[0]).toMatchObject({ lat: expect.stringMatching(/^20\.00/), lon: expect.stringMatching(/^73\.80/) }); expect(Number(r.rows[0].farmers)).toBe(2); expect(Object.keys(r.rows[0])).not.toContain('user_id');
    expect((await as(B1, () => db.query('select * from kv_sightings'))).rows).toHaveLength(1);
    await expect(as(B1, () => db.query(`insert into kv_sightings (crop, disease, cell_lat, cell_lon) values ('wheat', 'x_y', 20.123, 73)`))).rejects.toThrow(/permission denied/);
    await expect(as(null, () => db.query(`select kv_report('wheat', 'x_y', 20, 73)`))).rejects.toThrow(/permission denied/);
  });
  it('stops a flood of reports', async () => { await expect(as('00000000-0000-0000-0000-0000000000a9', async () => { for (let i = 0; i < 25; i++) await db.query(`select kv_report('rice', 'rice_blast', ${10 + i * 0.2}, 77)`); })).rejects.toThrow(/too many/); });
  it('machines: own listings only, ten at most, hidden after three flags, phones need sign-in', async () => {
    const add = () => db.query<{ id: string }>(`insert into kv_machines (kind, price, per, owner, phone, place, lat, lon) values ('tractor', 800, 'hour', 'A', '9876543210', 'Pune', 18.5, 73.9) returning id`), id = (await as(A1, add)).rows[0].id;
    expect((await as(B1, () => db.query('select phone from kv_machines'))).rows).toHaveLength(1); await expect(as(null, () => db.query('select * from kv_machines'))).rejects.toThrow(/permission denied/);
    await as(B1, () => db.query(`update kv_machines set price = 1`)); await as(B1, () => db.query('delete from kv_machines')); expect((await as(A1, () => db.query('select price from kv_machines'))).rows).toEqual([{ price: 800 }]);
    for (const n of [2, 3, 4]) await as(`00000000-0000-0000-0000-0000000000b${n}`, () => db.query(`insert into kv_flags (machine_id) values ('${id}')`));
    expect((await as(B1, () => db.query('select * from kv_machines'))).rows).toEqual([]); expect((await as(A1, () => db.query('select * from kv_machines'))).rows).toHaveLength(1);
    await expect(as(A1, async () => { for (let i = 0; i < 10; i++) await add(); })).rejects.toThrow(/row-level security/);
    await expect(as(B1, () => db.query(`insert into kv_machines (kind, price, per, owner, phone, place, lat, lon) values ('tractor', 1, 'hour', 'A', '123', 'P', 18, 73)`))).rejects.toThrow(/check constraint/);
  });
  it('prices: anyone reads, only the server writes, the trend is the middle price', async () => {
    await db.query(`insert into kv_prices values (current_date, 'Wheat', 'M', 'a', 2400), (current_date, 'Wheat', 'M', 'b', 2600), (current_date, 'Wheat', 'M', 'c', 2500)`);
    expect((await as(null, () => db.query<{ price: number }>(`select price from kv_price_trend('Wheat', 'M')`))).rows).toEqual([{ price: 2500 }]); await expect(as(A1, () => db.query(`insert into kv_prices values (current_date, 'x', 'y', 'z', 1)`))).rejects.toThrow(/permission denied/);
  });
});

describe('translations', () => {
  it('cover every phrase, in the right script, with the same numbers and blanks', () => {
    const out = execFileSync('node', ['scripts/phrases.mjs', '--check'], { encoding: 'utf8' }); expect(out).not.toMatch(/missing [1-9]|blanks [1-9]/);
    for (const [l, lo, hi] of [['gu', 0xa80, 0xaff], ['pa', 0xa00, 0xa7f], ['te', 0xc00, 0xc7f]] as const) {
      const d = JSON.parse(readFileSync(`src/locales/${l}.json`, 'utf8')) as Record<string, string>;
      for (const [k, v] of Object.entries(d)) { for (const ch of v) { const c = ch.charCodeAt(0); if (c >= 0x900 && c < 0xe00 && ch !== '।') expect(c >= lo && c <= hi, `${l}: ${v}`).toBe(true); } for (const n of k.match(/\d+(?:[.,]\d+)*/g) ?? []) expect(v, `${l}: ${k}`).toContain(n); }
    }
  });
});
