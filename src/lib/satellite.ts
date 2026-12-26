/**
 * Crop greenness from Sentinel-2, read straight from the open archive on AWS. No key and no server:
 * the browser asks a public catalogue for recent passes, then reads only the few pixels over the field.
 */
import { LAND } from './agro';
export interface Look { date: string; mean: number; /** share of the box hidden by cloud */ cloud: number; size: number; /** NDVI, row by row from the north-west; NaN where hidden */ px: Float32Array }
interface Item { properties: Record<string, unknown> & { datetime: string }; assets: Record<string, { href: string; 'proj:transform'?: number[] }> }

/** WGS84 to UTM, metres. */
export function utm(lat: number, lon: number, zone: number): [number, number] {
  const a = 6378137, f = 1 / 298.257223563, k = 0.9996, e = f * (2 - f), r = Math.PI / 180, p = lat * r, l = (lon - (zone * 6 - 183)) * r, ep = e / (1 - e);
  const N = a / Math.sqrt(1 - e * Math.sin(p) ** 2), T = Math.tan(p) ** 2, C = ep * Math.cos(p) ** 2, A = Math.cos(p) * l;
  const M = a * ((1 - e / 4 - (3 * e * e) / 64 - (5 * e ** 3) / 256) * p - ((3 * e) / 8 + (3 * e * e) / 32 + (45 * e ** 3) / 1024) * Math.sin(2 * p) + ((15 * e * e) / 256 + (45 * e ** 3) / 1024) * Math.sin(4 * p) - ((35 * e ** 3) / 3072) * Math.sin(6 * p));
  return [500000 + k * N * (A + ((1 - T + C) * A ** 3) / 6 + ((5 - 18 * T + T * T + 72 * C - 58 * ep) * A ** 5) / 120), k * (M + N * Math.tan(p) * (A * A / 2 + ((5 - T + 9 * C + 4 * C * C) * A ** 4) / 24 + ((61 - 58 * T + T * T + 600 * C - 330 * ep) * A ** 6) / 720)) + (lat < 0 ? 1e7 : 0)];
}
/** Scene classes that hide the crop: no data, saturated, cloud shadow, cloud, cirrus, snow. */
const HIDDEN = new Set([0, 1, 3, 8, 9, 10, 11]);
export const boxSide = (acres: number) => Math.min(60, Math.max(6, Math.round(Math.sqrt(acres * LAND.acre) / 10)));

export async function looks(lat: number, lon: number, acres: number, on: (l: Look) => void, want = 5): Promise<Look[]> {
  const now = new Date(), from = new Date(+now - 60 * 86_400_000);
  const r = await fetch('https://earth-search.aws.element84.com/v1/search', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ collections: ['sentinel-2-l2a'], intersects: { type: 'Point', coordinates: [lon, lat] }, datetime: `${from.toISOString()}/${now.toISOString()}`, limit: 14, sortby: [{ field: 'properties.datetime', direction: 'desc' }], query: { 'eo:cloud_cover': { lt: 60 } } }) });
  if (!r.ok) throw new Error(`catalogue ${r.status}`);
  const items = ((await r.json()).features ?? []) as Item[], { fromUrl } = await import('geotiff'), side = boxSide(acres), out: Look[] = [], seen = new Set<string>();
  for (const it of items) {
    const date = it.properties.datetime.slice(0, 10); if (out.length >= want) break; if (seen.has(date)) continue; seen.add(date);
    try {
      const code = Number(it.properties['proj:epsg'] ?? String(it.properties['proj:code'] ?? '').replace(/\D/g, '')), [E, N] = utm(lat, lon, code % 100), tr = it.assets.red['proj:transform']!;
      const x0 = Math.round((E - tr[2]) / 10 - side / 2), y0 = Math.round((tr[5] - N) / 10 - side / 2), read = async (n: string, w: number[]) => (await (await (await fromUrl(it.assets[n].href)).getImage()).readRasters({ window: w }))[0] as ArrayLike<number>;
      const s0 = [Math.floor(x0 / 2), Math.floor(y0 / 2)], sw = Math.ceil(side / 2) + 1, [red, nir, scl] = await Promise.all([read('red', [x0, y0, x0 + side, y0 + side]), read('nir', [x0, y0, x0 + side, y0 + side]), read('scl', [s0[0], s0[1], s0[0] + sw, s0[1] + sw])]);
      const off = it.properties['earthsearch:boa_offset_applied'] || Number(it.properties['s2:processing_baseline'] ?? 0) < 4 ? 0 : -1000, px = new Float32Array(side * side); let sum = 0, n = 0;
      for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
        const i = y * side + x, c = scl[(Math.floor((y0 + y) / 2) - s0[1]) * sw + Math.floor((x0 + x) / 2) - s0[0]], a = red[i] + off, b = nir[i] + off;
        if (HIDDEN.has(c) || red[i] === 0 || a + b <= 0) { px[i] = NaN; continue; } px[i] = Math.max(-0.2, Math.min(1, (b - a) / (b + a))); sum += px[i]; n++;
      }
      const l: Look = { date, mean: n ? sum / n : NaN, cloud: 1 - n / px.length, size: side, px };
      if (l.cloud < 0.4) { out.push(l); on(l); }
    } catch (e) { console.warn('pass skipped', date, e); }
  }
  return out;
}
export type Corner = 'nw' | 'ne' | 'sw' | 'se';
/** The weakest quarter of the field, if it is clearly behind the rest. */
export function weakest(l: Look): { corner: Corner; gap: number } | null {
  const s: Record<Corner, [number, number]> = { nw: [0, 0], ne: [0, 0], sw: [0, 0], se: [0, 0] }, h = l.size / 2;
  l.px.forEach((v, i) => { if (Number.isNaN(v)) return; const k = `${Math.floor(i / l.size) < h ? 'n' : 's'}${i % l.size < h ? 'w' : 'e'}` as Corner; s[k][0] += v; s[k][1]++; });
  const m = (Object.keys(s) as Corner[]).filter((k) => s[k][1] > 3).map((k) => ({ k, v: s[k][0] / s[k][1] })).sort((a, b) => a.v - b.v); if (m.length < 4) return null;
  const rest = (m[1].v + m[2].v + m[3].v) / 3, gap = rest - m[0].v; return gap >= 0.07 ? { corner: m[0].k, gap } : null;
}
