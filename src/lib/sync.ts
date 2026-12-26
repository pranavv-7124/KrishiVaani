/** Works out what changed on this phone and folds in what changed elsewhere. Pure, so it can be tested without a server. */
import type { Claim, Entry, Field, Scan } from '../store/store';
export type Kind = 'field' | 'entry' | 'scan' | 'claim';
export interface Row { kind: Kind; id: string; data: unknown; deleted: boolean; updated_at?: string }
export interface Data { fields: Field[]; ledger: Entry[]; scans: Scan[]; claims: Claim[] }
/** What the server had at the last sync, as text, by "kind:id". */
export type Base = Record<string, string>;
const WHERE: Record<Kind, keyof Data> = { field: 'fields', entry: 'ledger', scan: 'scans', claim: 'claims' };
const KINDS = Object.keys(WHERE) as Kind[];
/** Key order must not matter: a database hands objects back in its own order. */
export const stable = (v: unknown): string => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
export function flat(d: Data): Map<string, Row> {
  const m = new Map<string, Row>(), real = new Set(d.fields.filter((f) => !f.sample).map((f) => f.id));
  for (const kind of KINDS) for (const x of d[WHERE[kind]] as { id: string; field?: string; sample?: boolean }[]) { if (x.sample || (x.field && !real.has(x.field))) continue; m.set(`${kind}:${x.id}`, { kind, id: x.id, data: x, deleted: false }); }
  return m;
}
export function merge(local: Data, base: Base, remote: Row[]): { data: Data; push: Row[]; base: Base } {
  const mine = flat(local), push: Row[] = [], next: Base = { ...base }, take = new Map<string, Row>();
  const changed = (k: string) => (mine.has(k) ? stable(mine.get(k)!.data) !== base[k] : k in base);
  for (const r of remote) { const k = `${r.kind}:${r.id}`; if (!changed(k)) take.set(k, r); }
  for (const [k, r] of mine) if (changed(k)) { push.push(r); next[k] = stable(r.data); }
  for (const k of Object.keys(base)) if (!mine.has(k)) { const [kind, ...id] = k.split(':'); push.push({ kind: kind as Kind, id: id.join(':'), data: {}, deleted: true }); delete next[k]; take.delete(k); }
  const data: Data = { fields: [...local.fields], ledger: [...local.ledger], scans: [...local.scans], claims: [...local.claims] };
  for (const [k, r] of take) {
    const list = data[WHERE[r.kind]] as { id: string }[], i = list.findIndex((x) => x.id === r.id);
    if (r.deleted) { if (i >= 0) list.splice(i, 1); delete next[k]; } else { if (i >= 0) list[i] = r.data as { id: string }; else list.push(r.data as { id: string }); next[k] = stable(r.data); }
  }
  data.scans.sort((a, b) => b.at - a.at); return { data, push, base: next };
}
