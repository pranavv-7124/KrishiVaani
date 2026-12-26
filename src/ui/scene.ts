/**
 * The living field. Everything drawn here comes from data: plant shape and height from the crop and its age,
 * soil colour from the soil type and how dry it is, light from the hour, sway from wind speed, rain and cloud from the forecast.
 * Plants are painted once into small sprites, then stamped, so a frame costs a few hundred drawImage calls.
 */
import type { Crop, Shape, Soil } from '../data/crops';
import type { Sky } from '../lib/weather';

export interface SceneInput { crop: Pick<Crop, 'shape' | 'fruit'>; growth: number; soil: Soil; dry: number; hour: number; rise: number; set: number; wind: number; sky: Sky; rain: number }

const SOIL: Record<Soil, [number, number, number]> = { black: [62, 52, 48], loam: [122, 88, 58], red: [142, 72, 46], sandy: [176, 142, 96] };
type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;
const css = (c: RGB, a = 1) => `rgba(${c.map((x) => Math.round(x)).join(',')},${a})`;
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Sky keyframes by sun height: -1 deep night, 0 horizon, 1 noon. */
const KEY: { h: number; top: RGB; low: RGB; tint: RGB }[] = [
  { h: -1, top: [9, 20, 44], low: [26, 46, 78], tint: [70, 92, 140] },
  { h: -0.22, top: [28, 42, 88], low: [112, 88, 122], tint: [112, 112, 156] },
  { h: 0.02, top: [82, 112, 162], low: [250, 178, 104], tint: [255, 206, 160] },
  { h: 0.22, top: [92, 160, 208], low: [255, 226, 168], tint: [255, 238, 208] },
  { h: 0.6, top: [70, 152, 212], low: [198, 230, 240], tint: [255, 255, 255] },
  { h: 1, top: [54, 140, 208], low: [188, 226, 242], tint: [255, 255, 255] },
];
export function sunHeight(hour: number, rise: number, set: number) {
  if (hour >= rise && hour <= set) return Math.sin((Math.PI * (hour - rise)) / (set - rise));
  const night = 24 - (set - rise), since = hour > set ? hour - set : hour + 24 - set;
  return -Math.sin((Math.PI * since) / night);
}
export function light(h: number, sky: Sky) {
  let i = 0; while (i < KEY.length - 2 && KEY[i + 1].h < h) i++;
  const a = KEY[i], b = KEY[i + 1], t = Math.min(1, Math.max(0, (h - a.h) / (b.h - a.h)));
  let top = mix(a.top, b.top, t), low = mix(a.low, b.low, t), tint = mix(a.tint, b.tint, t);
  const grey = { clear: 0, cloud: 0.35, fog: 0.6, rain: 0.62, storm: 0.78 }[sky], d = Math.max(0.12, Math.min(1, h + 0.35));
  const g: RGB = [138 * d + 14, 152 * d + 16, 166 * d + 24];
  top = mix(top, g, grey); low = mix(low, mix(g, [206, 214, 218], 0.35 * d), grey); tint = mix(tint, [176, 188, 198].map((x) => x * (0.45 + 0.55 * d)) as RGB, grey * 0.8);
  return { top, low, tint };
}
/** Same question for text lower down, near the horizon. */
export const darkLow = (h: number, sky: Sky) => { const { top, low } = light(h, sky), m = mix(top, low, 0.62); return m[0] * 0.3 + m[1] * 0.59 + m[2] * 0.11 < 128; };
/** True when text over the upper sky should be white. */
export const darkSky = (h: number, sky: Sky) => { const { top } = light(h, sky); return top[0] * 0.3 + top[1] * 0.59 + top[2] * 0.11 < 128; };

const SW = 120, SH = 200, SWAY = 7, VARIANTS = 3;
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

function plant(g: CanvasRenderingContext2D, shape: Shape, fruit: string, growth: number, lean: number, seed: number) {
  const r = rng(seed * 7919 + 3), ripe = smooth(0.82, 1, growth), young = smooth(0, 0.45, growth);
  const green: RGB = mix(mix([112, 176, 62], [38, 118, 52], young), shape === 'grass' ? [214, 172, 72] : [140, 140, 62], ripe * (shape === 'grass' ? 0.95 : 0.5));
  const tall = { grass: 118, tall: 186, bush: 112, low: 66, vine: 140 }[shape], H = 12 + tall * Math.min(1, 0.06 + 0.94 * smooth(0, 0.62, growth));
  const x0 = SW / 2, y0 = SH - 4;
  g.lineCap = 'round';
  const at = (t: number, dx = 0): [number, number] => [x0 + dx * t + lean * t * t * (H / 100), y0 - H * t];
  const blade = (t: number, len: number, dir: number, w: number, c: RGB) => {
    const [x, y] = at(t), ex = x + dir * len, ey = y - len * 0.35;
    g.fillStyle = css(c); g.beginPath(); g.moveTo(x, y + w); g.quadraticCurveTo(x + dir * len * 0.45, y - len * 0.75, ex, ey + len * 0.35); g.quadraticCurveTo(x + dir * len * 0.4, y - len * 0.45, x, y - w); g.fill();
  };
  if (shape === 'grass') {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const dx = (i - (n - 1) / 2) * 6 * (0.5 + young) + (r() - 0.5) * 6, h = 0.72 + r() * 0.28, [ex, ey] = at(h, dx * 1.7), c = mix(green, [255, 255, 200], r() * 0.14);
      g.strokeStyle = css(c); g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0 + dx * 0.35, y0); g.quadraticCurveTo(x0 + dx * 0.7, y0 - H * 0.55, ex, ey); g.stroke();
      if (growth > 0.52 && i % 2 === 0) { g.strokeStyle = growth > 0.8 ? fruit : css(mix(green, [200, 210, 120], 0.5)); g.lineWidth = 5.5; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + lean * 0.12 + dx * 0.1, ey - 17 * smooth(0.5, 0.75, growth)); g.stroke(); }
    }
  } else if (shape === 'tall') {
    const [tx, ty] = at(1); g.strokeStyle = css(mix(green, [90, 110, 50], 0.4)); g.lineWidth = 4.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0, y0 - H * 0.5, tx, ty); g.stroke();
    const n = Math.round(3 + 6 * young);
    for (let i = 0; i < n; i++) blade(0.12 + (0.82 * i) / n, (26 + 22 * Math.sin((Math.PI * i) / n)) * (0.45 + 0.55 * young), i % 2 ? 1 : -1, 3.2, mix(green, [210, 240, 140], r() * 0.18));
    if (growth > 0.5) { g.strokeStyle = fruit; g.lineWidth = 3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + i * 4 + lean * 0.2, ty - 13 + Math.abs(i) * 2); g.stroke(); } }
  } else {
    const wide = { bush: 34, low: 34, vine: 48 }[shape] * (0.25 + 0.75 * young), n = Math.round(14 + 30 * young);
    if (shape === 'vine') { g.strokeStyle = '#6b4a34'; g.lineWidth = 6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + lean * 0.2, y0 - H * 0.7); g.stroke(); }
    else { g.strokeStyle = css(mix(green, [90, 80, 50], 0.5)); g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(...at(0.6)); g.stroke(); }
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()), base = shape === 'vine' ? 0.72 : 0.5, t = base + Math.sin(a) * d * (shape === 'vine' ? 0.28 : 0.46), [x, y] = at(Math.max(0.08, t));
      g.fillStyle = css(mix(mix(green, [18, 70, 36], 0.42 * (1 - t)), [226, 246, 150], r() * 0.26)); g.beginPath(); g.ellipse(x + Math.cos(a) * d * wide, y, 8.5 * (0.6 + 0.4 * young), 5.4 * (0.6 + 0.4 * young), r() * 3, 0, 7); g.fill();
    }
    if (growth > 0.5) for (let i = 0; i < 7; i++) { const [x, y] = at(0.3 + r() * 0.6); g.fillStyle = fruit; g.beginPath(); g.arc(x + (r() - 0.5) * wide * 1.6, y, 2.6 + 2.6 * smooth(0.5, 0.9, growth), 0, 7); g.fill(); }
  }
}

export class Scene {
  private g: CanvasRenderingContext2D; private sprites: HTMLCanvasElement[] = []; private key = ''; private raf = 0; private last = 0; private t = 0;
  private w = 0; private h = 0; private dpr = 1; private drops: { x: number; y: number; v: number }[] = []; private visible = true; private io: IntersectionObserver; private ro: ResizeObserver;
  private cur: SceneInput; private goal: SceneInput; private still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Horizon, as a share of the canvas height. */ static HORIZON = 0.56;
  constructor(private c: HTMLCanvasElement, input: SceneInput) {
    this.g = c.getContext('2d', { alpha: false })!; this.cur = { ...input }; this.goal = input;
    this.ro = new ResizeObserver(() => { this.size(); this.draw(); }); this.ro.observe(c);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.wake(); }); this.io.observe(c);
    document.addEventListener('visibilitychange', this.wake); this.size(); this.wake();
  }
  set(i: SceneInput) { this.goal = i; if (this.still) { this.cur = { ...i }; this.draw(); } else this.wake(); }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.ro.disconnect(); this.io.disconnect(); document.removeEventListener('visibilitychange', this.wake); }
  private wake = () => { if (this.still) { this.draw(); return; } if (this.visible && !document.hidden) { if (!this.raf) { this.last = 0; this.raf = requestAnimationFrame(this.tick); } } else { cancelAnimationFrame(this.raf); this.raf = 0; } };
  private size() { this.dpr = Math.min(1.75, devicePixelRatio || 1); this.w = this.c.clientWidth; this.h = this.c.clientHeight; this.c.width = Math.max(1, this.w * this.dpr); this.c.height = Math.max(1, this.h * this.dpr); }
  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    if (now - this.last < 31) return; // about 30 frames a second is plenty for wind
    const dt = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0.03; this.last = now; this.t += dt;
    const k = 1 - Math.exp(-dt * 9), a = this.cur, b = this.goal, l = (x: number, y: number) => x + (y - x) * k;
    this.cur = { ...b, hour: l(a.hour, b.hour), wind: l(a.wind, b.wind), dry: l(a.dry, b.dry), rain: l(a.rain, b.rain), growth: Math.abs(a.growth - b.growth) < 0.01 ? b.growth : l(a.growth, b.growth) };
    this.draw();
  };
  private build() {
    const { crop, growth } = this.cur, key = `${crop.shape}${crop.fruit}${growth.toFixed(2)}`;
    if (key === this.key) return; this.key = key; this.sprites = [];
    for (let v = 0; v < VARIANTS; v++) for (let s = 0; s < SWAY; s++) { const c = document.createElement('canvas'); c.width = SW; c.height = SH; plant(c.getContext('2d')!, crop.shape, crop.fruit, growth, (s - (SWAY - 1) / 2) * 7, v + 1); this.sprites.push(c); }
  }
  private draw() {
    if (!this.w || !this.h) return; this.build();
    const { g, w, h, cur } = this, hy = h * Scene.HORIZON, sun = sunHeight(cur.hour, cur.rise, cur.set), L = light(sun, cur.sky);
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    let s = g.createLinearGradient(0, 0, 0, hy); s.addColorStop(0, css(L.top)); s.addColorStop(1, css(L.low)); g.fillStyle = s; g.fillRect(0, 0, w, hy + 2);
    if (sun < -0.1 && cur.sky === 'clear') { const r = rng(42); g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { g.globalAlpha = (0.2 + r() * 0.6) * smooth(-0.1, -0.5, sun); g.fillRect(r() * w, r() * hy * 0.85, 1.4, 1.4); } g.globalAlpha = 1; }
    this.clouds(sun);
    // far tree line
    const r = rng(11); g.fillStyle = css(mix([44, 92, 66], L.low, 0.5)); g.beginPath(); g.moveTo(0, hy + 2);
    for (let x = 0; x <= w + 24; x += 24) { const y = hy - 5 - r() * 9 - (r() > 0.86 ? 12 : 0); g.quadraticCurveTo(x - 12, y - 5, x, y); } g.lineTo(w, hy + 2); g.fill();
    // soil, darker when wet
    const base = mix(SOIL[cur.soil].map((x) => x * 0.72) as RGB, SOIL[cur.soil], Math.min(1, cur.dry)); s = g.createLinearGradient(0, hy, 0, h); const far = mix(base, cur.growth > 0.85 && cur.crop.shape === 'grass' ? [190, 158, 70] : [64, 122, 58], Math.min(0.85, cur.growth * 2)); s.addColorStop(0, css(mix(far, L.low, 0.25))); s.addColorStop(0.1, css(far)); s.addColorStop(0.42, css(base)); s.addColorStop(1, css(base.map((x) => x * 0.86) as RGB)); g.fillStyle = s; g.fillRect(0, hy, w, h - hy);
    const vx = w * 0.5, span = Math.max(w, 620), gap = Math.min(118, span / 7.4), rows = Math.min(40, Math.ceil((w / gap) * 2.6));
    g.fillStyle = css(base.map((x) => x * 0.7) as RGB, 0.75);
    for (let i = -rows; i <= rows; i++) { const x = vx + (i + 0.5) * gap, q = gap * 0.2; g.beginPath(); g.moveTo(vx + (i + 0.5) * gap * 0.045, hy); g.lineTo(x - q, h); g.lineTo(x + q, h); g.fill(); }
    // plants, far to near
    const sway = Math.min(1.5, cur.wind / 14), depth = 20;
    for (let d = depth; d >= 0; d--) {
      const z = 1 + d * 0.5, k = 1 / z, y = hy + (h - hy) * k * 1.02, sc = k * Math.min(1.25, (h / 520)) * 1.12, pw = SW * sc, ph = SH * sc;
      if (y - ph > h) continue;
      const lim = Math.min(rows, Math.ceil((w / 2 + pw) / (gap * k)));
      for (let i = -lim; i <= lim; i++) {
        const j = ((i * 31 + d * 17) % 7 + 7) % 7, x = vx + i * gap * k + (j - 3) * 1.6 * k, ph0 = this.t * (1.1 + sway) + x * 0.012 + d * 0.5;
        const lean = (Math.sin(ph0) * 0.62 + Math.sin(ph0 * 2.3 + j) * 0.28) * sway + sway * 0.45, f = Math.max(0, Math.min(SWAY - 1, Math.round((SWAY - 1) / 2 + lean * 2.1)));
        g.drawImage(this.sprites[(j % VARIANTS) * SWAY + f], x - pw / 2, y - ph + (3 + (((i * 13 + d * 7) % 5 + 5) % 5) * 7) * k, pw, ph);
      }
    }
    // light of the hour over the land
    g.globalCompositeOperation = 'multiply'; g.fillStyle = css(L.tint); g.fillRect(0, hy, w, h - hy); g.globalCompositeOperation = 'source-over';
    s = g.createLinearGradient(0, hy - 14, 0, hy + (h - hy) * 0.28); s.addColorStop(0, css(L.low, 0.5)); s.addColorStop(1, css(L.low, 0)); g.fillStyle = s; g.fillRect(0, hy - 14, w, (h - hy) * 0.3 + 14);
    if (cur.rain > 0.05) this.rainfall(cur.rain);
  }
  private clouds(sun: number) {
    const n = { clear: 0, cloud: 5, fog: 7, rain: 8, storm: 10 }[this.cur.sky]; if (!n) return;
    const { g, w, h } = this, r = rng(5), b = Math.max(0.2, Math.min(1, sun + 0.45)), c: RGB = this.cur.sky === 'cloud' ? [255 * b, 255 * b, 255 * b] : [188 * b, 196 * b, 206 * b];
    for (let i = 0; i < n; i++) {
      const sz = 60 + r() * 110, x = ((r() * w * 1.4 + this.t * (3 + this.cur.wind * 0.35)) % (w + sz * 4)) - sz * 2, y = h * (0.05 + r() * 0.3), q = g.createRadialGradient(x, y, 0, x, y, sz * 1.5);
      q.addColorStop(0, css(c, 0.5)); q.addColorStop(1, css(c, 0)); g.fillStyle = q; g.save(); g.translate(0, y * 0.62); g.scale(1, 0.38); g.beginPath(); g.arc(x, y, sz * 1.5, 0, 7); g.fill(); g.restore();
    }
  }
  private rainfall(mm: number) {
    const { g, w, h } = this, n = Math.round(Math.min(220, 40 + mm * 45) * Math.min(1, w / 900 + 0.35)); while (this.drops.length < n) this.drops.push({ x: Math.random() * w * 1.2, y: Math.random() * h, v: 620 + Math.random() * 380 }); this.drops.length = n;
    g.strokeStyle = 'rgba(226,238,246,.42)'; g.lineWidth = 1.1; g.beginPath(); const sl = this.cur.wind * 0.012;
    for (const d of this.drops) { d.y += d.v * 0.033; d.x += d.v * 0.033 * sl; if (d.y > h) { d.y = -20; d.x = Math.random() * w * 1.2 - w * 0.1; } g.moveTo(d.x, d.y); g.lineTo(d.x - 15 * sl, d.y - 15); } g.stroke();
  }
}

/** One still plant, for pickers and lists. */
export function paintPlant(c: HTMLCanvasElement, crop: Pick<Crop, 'shape' | 'fruit'>, growth: number, seed = 2) {
  c.width = SW * 2; c.height = SH * 2; const g = c.getContext('2d')!; g.scale(2, 2); plant(g, crop.shape, crop.fruit, growth, 0, seed);
}
