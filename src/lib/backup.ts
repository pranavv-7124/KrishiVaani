import type { Claim, Entry, Field, Scan } from '../store/store';
import { CROPS, SOILS } from '../data/crops';
interface Backup { app: 'krishivaani'; v: 1; fields: Field[]; ledger: Entry[]; scans: Scan[]; claims: Claim[] }
export const pack = (s: { fields: Field[]; ledger: Entry[]; scans: Scan[]; claims: Claim[] }): string => JSON.stringify({ app: 'krishivaani', v: 1, fields: s.fields, ledger: s.ledger, scans: s.scans, claims: s.claims } satisfies Backup);
const day = (x: unknown) => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x)), num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
/** Checks a file before it replaces anything. Returns null when it is not one of ours. */
export function unpack(text: string): Pick<Backup, 'fields' | 'ledger' | 'scans' | 'claims'> | null {
  try {
    const b = JSON.parse(text); if (b?.app !== 'krishivaani' || !Array.isArray(b.fields)) return null;
    const fields = b.fields.filter((f: Field) => f && typeof f.id === 'string' && typeof f.name === 'string' && CROPS.some((c) => c.id === f.crop) && SOILS.some((s) => s.id === f.soil) && day(f.sown) && num(f.acres) && num(f.place?.lat) && num(f.place?.lon) && Array.isArray(f.done) && (f.watered === undefined || day(f.watered)));
    const ids = new Set(fields.map((f: Field) => f.id)), ledger = (Array.isArray(b.ledger) ? b.ledger : []).filter((e: Entry) => e && ids.has(e.field) && day(e.date) && num(e.amount) && typeof e.what === 'string');
    const scans = (Array.isArray(b.scans) ? b.scans : []).filter((s: Scan) => s && num(s.at) && typeof s.disease === 'string' && typeof s.thumb === 'string' && s.thumb.startsWith('data:image/jpeg;base64,'));
    // Damage photos stay on the phone that took them, so a restored claim starts without them.
    const claims = (Array.isArray(b.claims) ? b.claims : []).filter((c: Claim) => c && typeof c.id === 'string' && ids.has(c.field) && typeof c.at === 'string' && !Number.isNaN(Date.parse(c.at)) && typeof c.cause === 'string' && num(c.share)).map((c: Claim) => ({ ...c, note: String(c.note ?? ''), photos: [] }));
    return { fields, ledger, scans, claims };
  } catch { return null; }
}
