import { json, limited, str } from './_shared.js';

/** "Current Daily Price of Various Commodities from Various Markets (Mandi)", Agmarknet via data.gov.in. */
const RESOURCE = '9ef84268-d588-465a-a308-a864a43d0070';
export interface MandiRow { state: string; district: string; market: string; variety: string; date: string; min: number; max: number; modal: number }

/** Saves the day's prices to the shared database, if there is one. Never holds up or breaks the answer. */
async function keep(commodity: string, rows: MandiRow[]) {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY; if (!url || !key || !rows.length) return;
  const m = new Map<string, unknown>(); for (const r of rows) { const d = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(r.date); if (d) m.set(`${r.state}|${r.market}|${r.date}`, { day: `${d[3]}-${d[2]}-${d[1]}`, commodity, state: r.state, market: r.market, modal: Math.round(r.modal) }); }
  await fetch(`${url}/rest/v1/kv_prices?on_conflict=commodity,state,day,market`, { method: 'POST', signal: AbortSignal.timeout(4000), headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify([...m.values()]) }).catch(() => {});
}
export async function GET(req: Request): Promise<Response> {
  const key = process.env.DATA_GOV_IN_KEY;
  if (!key) return json({ error: 'no-key' }, 503);
  if (limited(req, 30)) return json({ error: 'slow-down' }, 429);
  const q = new URL(req.url).searchParams, commodity = str(q.get('commodity'), 60), state = str(q.get('state'), 40);
  if (!commodity) return json({ error: 'bad-request' }, 400);
  const p = new URLSearchParams({ 'api-key': key, format: 'json', limit: '500', 'filters[commodity]': commodity });
  if (state) p.set('filters[state.keyword]', state);
  try {
    const r = await fetch(`https://api.data.gov.in/resource/${RESOURCE}?${p}`, { signal: AbortSignal.timeout(20_000), headers: { accept: 'application/json' } });
    if (!r.ok) return json({ error: 'upstream' }, 502);
    const j = await r.json(), num = (v: unknown) => Number(String(v ?? '').replace(/,/g, '')) || 0;
    const rows: MandiRow[] = (j.records ?? []).map((raw: Record<string, unknown>) => {
      const x = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.toLowerCase(), v]));
      return { state: String(x.state ?? ''), district: String(x.district ?? ''), market: String(x.market ?? ''), variety: String(x.variety ?? ''), date: String(x.arrival_date ?? ''), min: num(x.min_price), max: num(x.max_price), modal: num(x.modal_price) };
    }).filter((x: MandiRow) => x.modal > 0 && (!state || x.state.toLowerCase() === state.toLowerCase())).sort((a: MandiRow, b: MandiRow) => b.modal - a.modal);
    await keep(commodity, rows);
    return json({ rows }, 200, { 'cache-control': 'public, max-age=600, s-maxage=1800, stale-while-revalidate=86400' });
  } catch { return json({ error: 'upstream' }, 502); }
}
