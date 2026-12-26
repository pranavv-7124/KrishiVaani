/** Leaf disease check. The model runs inside the browser; the photo never leaves the phone. */
import type { InferenceSession } from 'onnxruntime-web';
export interface Meta { labels: string[]; size: number; temperature: number; version: string; metrics: { lab: number; field: number; fieldTop3: number; fieldCropKnown: number; fieldImages: number; /** right answers with the crop known. outside: photos from collections the model never learned from */ crops: Record<string, { acc: number; n: number; outside: boolean }> } }
export interface Guess { id: string; p: number }
export interface Result { guesses: Guess[]; notLeaf: number; /** share of belief on the chosen crop; under 0.15 it is probably another plant */ match: number; /** size x size heat, 0 to 1 */ heat: Float32Array; heatSize: number; ms: number }
type Ort = typeof import('onnxruntime-web');
let ready: Promise<{ ort: Ort; s: InferenceSession; meta: Meta }> | null = null;

async function download(url: string, on: (part: number) => void): Promise<ArrayBuffer> {
  const r = await fetch(url); if (!r.ok || !r.body) throw new Error(`${url} ${r.status}`);
  const total = Number(r.headers.get('content-length')) || 0, zipped = !!r.headers.get('content-encoding'), chunks: Uint8Array[] = []; let n = 0; const rd = r.body.getReader();
  for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); n += value.length; if (total && !zipped) on(n / total); }
  const out = new Uint8Array(n); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; } return out.buffer;
}
// Raise v with each new model: phones keep the old file for good.
export function loadModel(on: (part: number) => void = () => {}) {
  return (ready ??= (async () => {
    const [ort, wasm, meta] = await Promise.all([import('onnxruntime-web/wasm') as unknown as Promise<Ort>, import('onnxruntime-web/ort-wasm-simd-threaded.wasm?url'), fetch('/model/leaf.json?v=2').then((r) => r.json() as Promise<Meta>)]);
    ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = { wasm: wasm.default };
    const buf = await download('/model/leaf.onnx?v=2', on);
    return { ort, meta, s: await ort.InferenceSession.create(buf, { executionProviders: ['wasm'] }) };
  })().catch((e) => { ready = null; throw e; }));
}
export const softmax = (z: ArrayLike<number>, keep: number[], T: number) => { const m = Math.max(...keep.map((i) => z[i])), e = keep.map((i) => Math.exp((z[i] - m) / T)), s = e.reduce((a, b) => a + b, 0); return e.map((x) => x / s); };

/** Labels start with the crop. Chilli uses the capsicum classes: same family, same disease. */
const PREFIX: Record<string, string> = { tomato: 'tomato_', potato: 'potato_', maize: 'maize_', chilli: 'pepper_', grapes: 'grape_', apple: 'apple_', rice: 'rice_', wheat: 'wheat_', cotton: 'cotton_', soybean: 'soy_', sugarcane: 'cane_' };
export const MODEL_CROPS = Object.keys(PREFIX);

export async function diagnose(img: HTMLCanvasElement, crop: string): Promise<Result> {
  const { ort, s, meta } = await loadModel(), t0 = performance.now(), N = meta.size, c = document.createElement('canvas'); c.width = c.height = N;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, N, N);
  const px = g.getImageData(0, 0, N, N).data, x = new Float32Array(3 * N * N);
  for (let i = 0, k = 0; i < px.length; i += 4, k++) { x[k] = (px[i] - 127) / 128; x[k + N * N] = (px[i + 1] - 127) / 128; x[k + 2 * N * N] = (px[i + 2] - 127) / 128; }
  const out = await s.run({ image: new ort.Tensor('float32', x, [1, 3, N, N]) }), z = out.logits.data as Float32Array, cam = out.cam.data as Float32Array, H = out.cam.dims[2];
  const all = meta.labels.map((_, i) => i), pAll = softmax(z, all, meta.temperature), at = (l: string) => pAll[meta.labels.indexOf(l)];
  const keep = all.filter((i) => meta.labels[i].startsWith(PREFIX[crop] ?? '\0')), p = softmax(z, keep, meta.temperature);
  const guesses = keep.map((i, k) => ({ id: meta.labels[i], p: p[k], i })).sort((a, b) => b.p - a.p);
  const off = guesses[0].i * H * H, heat = cam.slice(off, off + H * H); let lo = Infinity, hi = -Infinity; for (const v of heat) { lo = Math.min(lo, v); hi = Math.max(hi, v); } for (let i = 0; i < heat.length; i++) heat[i] = (heat[i] - lo) / (hi - lo || 1);
  return { guesses: guesses.map(({ id, p: q }) => ({ id, p: q })), notLeaf: at('not_leaf'), match: keep.reduce((a, i) => a + pAll[i], 0), heat, heatSize: H, ms: performance.now() - t0 };
}

/** Reads a photo, squares it from the middle and keeps it small. Honours the phone's rotation tag. */
export async function square(file: Blob, size = 768): Promise<HTMLCanvasElement> {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), m = Math.min(b.width, b.height), n = Math.min(size, m), c = document.createElement('canvas'); c.width = c.height = n;
  const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(b, (b.width - m) / 2, (b.height - m) / 2, m, m, 0, 0, n, n); b.close(); return c;
}
/** Warns about photos too dark, too bright or too blurred to judge. */
export function quality(c: HTMLCanvasElement): 'ok' | 'dark' | 'bright' | 'blur' {
  const n = 160, s = document.createElement('canvas'); s.width = s.height = n; const g = s.getContext('2d', { willReadFrequently: true })!; g.drawImage(c, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, y = new Float32Array(n * n); let m = 0;
  for (let i = 0; i < y.length; i++) { y[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11; m += y[i]; } m /= y.length; if (m < 38) return 'dark'; if (m > 238) return 'bright';
  let a = 0, b = 0, k = 0; for (let r = 1; r < n - 1; r++) for (let q = 1; q < n - 1; q++) { const i = r * n + q, l = 4 * y[i] - y[i - 1] - y[i + 1] - y[i - n] - y[i + n]; a += l; b += l * l; k++; } return b / k - (a / k) ** 2 < 12 ? 'blur' : 'ok';
}
