import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cropById, type Crop, type Soil } from '../data/crops';
import { SPRAY_WHY, type Plan } from '../lib/advice';
import { clock, useT, type L3 } from '../lib/i18n';
import { sky as skyOf, type Weather } from '../lib/weather';
import type { SprayHour } from '../lib/agro';
import { Scene, darkLow, darkSky, sunHeight, type SceneInput } from './scene';

const hr = (t: string) => Number(t.slice(11, 13)) + Number(t.slice(14, 16)) / 60;
const RATE: Record<SprayHour['rating'], L3> = { good: ['Good for spraying', 'छिड़काव के लिए ठीक', 'फवारणीसाठी योग्य'], care: ['Spray with care', 'सावधानी से छिड़कें', 'काळजीपूर्वक फवारा'], no: ['Do not spray', 'छिड़काव न करें', 'फवारणी करू नका'] };
const COL = { good: '#157a3c', care: '#f8b800', no: 'rgba(255,255,255,.62)' };
// The arc in a 100 x 100 box: sunrise at the left foot, noon at the top, sunset at the right.
const X = (u: number) => 8 + 84 * u, Y = (u: number) => 97 - 62 * Math.sin(Math.PI * u);

interface Props { crop?: Crop['id']; soil?: Soil; growth: number; dry?: number; weather: Weather | null; plan?: Plan | null; top: ReactNode; children: ReactNode; idle?: boolean }
export function FieldScene({ crop = 'wheat', soil = 'black', growth, dry = 0.6, weather, plan, top, children, idle }: Props) {
  const { t, lang } = useT(), ref = useRef<HTMLCanvasElement>(null), scene = useRef<Scene | null>(null);
  const [hour, setHour] = useState<number | null>(null), [clockNow, setNow] = useState(() => new Date()); // null means "now"
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 60_000); return () => clearInterval(id); }, []);
  const real = clockNow.getHours() + clockNow.getMinutes() / 60, h = hour ?? (idle ? 7.6 : real), c = cropById(crop), today = plan?.today;
  const day = weather?.days.find((d) => d.d === today), rise = day ? hr(day.sunrise) : 6.6, set = day ? hr(day.sunset) : 18.3;
  const at = weather && today ? weather.hours.find((x) => x.t === `${today}T${String(Math.min(23, Math.floor(h))).padStart(2, '0')}:00`) : undefined;
  const live = hour === null && weather && Date.now() - weather.at < 5_400_000 ? weather.now : undefined;
  const wx = { temp: live?.temp ?? at?.temp, wind: live?.wind ?? at?.wind ?? 7, sky: skyOf(live?.code ?? at?.code ?? 0), rain: at && at.pop >= 40 ? at.rain : live?.rain ?? 0 };
  if (wx.rain >= 0.1 && (wx.sky === 'clear' || wx.sky === 'cloud')) wx.sky = 'rain';
  const input: SceneInput = { crop: c, growth, soil, dry, hour: h, rise, set, wind: wx.wind, sky: wx.sky, rain: wx.rain };
  useEffect(() => { const s = new Scene(ref.current!, input); s.sunDisc = !!idle; scene.current = s; return () => s.stop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { scene.current?.set(input); });
  // The welcome field lives through a whole day in under a minute: slow by day, quick by night.
  useEffect(() => { if (!idle || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t0 = performance.now(), id = setInterval(() => { if (document.hidden) return; const s = ((performance.now() - t0) / 1000) % 52; setHour(s < 38 ? 7.6 + (s / 38) * 12 : (19.6 + ((s - 38) / 14) * 12) % 24); }, 120); return () => clearInterval(id); }, [idle]);
  const point = (e: React.PointerEvent) => { if (!scene.current) return; const b = e.currentTarget.getBoundingClientRect(); scene.current.touch = { x: e.clientX - b.x, y: e.clientY - b.y }; };

  const sun = sunHeight(h, rise, set), up = sun >= 0, u = up ? (h - rise) / (set - rise) : (h > set ? h - set : h + 24 - set) / (24 - set + rise);
  const rate = plan?.spray.find((s) => Number(s.t.slice(11, 13)) === Math.floor(h));
  const arcs = useMemo(() => (plan?.spray ?? []).filter((s) => s.why !== 'dark').map((s) => {
    const a = Math.max(0, (hr(s.t) - rise) / (set - rise)) + 0.006, b = Math.min(1, (hr(s.t) + 1 - rise) / (set - rise)) - 0.006;
    return { t: s.t, c: COL[s.rating], d: Array.from({ length: 5 }, (_, i) => { const q = a + ((b - a) * i) / 4; return `${i ? 'L' : 'M'}${X(q).toFixed(2)} ${Y(q).toFixed(2)}`; }).join('') };
  }), [plan?.spray, rise, set]);
  const label = clock(`2000-01-01T${String(Math.floor(h)).padStart(2, '0')}:00`, lang), wind = Math.round(wx.wind);
  const words = [wx.temp !== undefined && `${Math.round(wx.temp)}°C`, t(['wind {w} km/h', 'हवा {w} किमी/घंटा', 'वारा {w} किमी/तास'], { w: wind }), wx.rain >= 0.1 && t(['rain', 'बारिश', 'पाऊस'])].filter(Boolean).join(', ');

  return <section className={`scene${idle ? ' idle' : ''}${darkSky(sun, wx.sky) ? ' dark' : ''}`} onPointerMove={point} onPointerLeave={() => { if (scene.current) scene.current.touch = null; }} onPointerDown={(e) => { point(e); const b = e.currentTarget.getBoundingClientRect(); if (!(e.target as Element).closest('button,a,input,.now')) scene.current?.startle(e.clientX - b.x, e.clientY - b.y); }}>
    <canvas ref={ref} aria-hidden="true" />
    <div className="scene-top">{top}</div>
    {!idle && <div className="arc">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d={Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 40)} ${Y(i / 40)}`).join('')} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        {arcs.map((a) => <path key={a.t} d={a.d} fill="none" stroke={a.c} strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
      </svg>
      <span style={{ position: 'absolute', left: `${X(u)}%`, top: `${Y(u)}%`, transform: 'translate(-50%,-50%)', pointerEvents: 'none', lineHeight: 0 }}><svg style={{ position: 'static', width: 52, height: 52 }} viewBox="-26 -26 52 52" aria-hidden="true"><circle className="sunring" r="21" fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="2" />{up ? <circle r="16" fill="#ffd21f" /> : <path d="M5-14A15 15 0 1 0 13 9 12 12 0 0 1 5-14" fill="#f3f0dc" />}</svg></span>
      <input type="range" min={0} max={23.75} step={0.25} value={h} aria-label={t(['Hour of the day', 'दिन का समय', 'दिवसाची वेळ'])} aria-valuetext={`${label}, ${words}${rate ? `, ${t(RATE[rate.rating])}` : ''}`} onChange={(e) => setHour(Number(e.target.value))} onDoubleClick={() => setHour(null)} onPointerUp={() => setTimeout(() => setHour((x) => (x !== null && Math.abs(x - real) < 0.4 ? null : x)), 0)} />
      <div className="readout" style={{ color: darkLow(sun, wx.sky) ? '#fff' : '#10291c' }}><b>{hour === null ? t(['Now', 'अभी', 'आत्ता']) : label}</b><span>{weather ? words : ''}{rate && <><br />{t(RATE[rate.rating])}{rate.why ? `: ${t(SPRAY_WHY[rate.why])}` : ''}</>}</span></div>
    </div>}
    {children}
  </section>;
}
