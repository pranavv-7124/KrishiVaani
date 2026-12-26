/** Open-Meteo client. Free, no key, and it allows browser calls. */
export interface Hour { t: string; temp: number; rh: number; pop: number; rain: number; wind: number; gust: number; code: number }
export interface Day { d: string; max: number; min: number; rain: number; pop: number; et0: number; sunrise: string; sunset: string; code: number }
export interface Weather {
  at: number; tz: string;
  now: { t: string; temp: number; rh: number; rain: number; wind: number; code: number; isDay: boolean };
  hours: Hour[]; days: Day[];
}
export interface Place { name: string; lat: number; lon: number }

const HOURLY = 'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,weather_code';
const DAILY = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,et0_fao_evapotranspiration,sunrise,sunset';
export const PAST_DAYS = 21;

export function forecastUrl(lat: number, lon: number) {
  const q = new URLSearchParams({
    latitude: lat.toFixed(3), longitude: lon.toFixed(3), timezone: 'auto',
    past_days: String(PAST_DAYS), forecast_days: '7',
    current: 'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,is_day',
    hourly: HOURLY, daily: DAILY,
  });
  return `https://api.open-meteo.com/v1/forecast?${q}`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function parseForecast(j: any, at = Date.now()): Weather {
  const h = j.hourly, d = j.daily, n = (x: unknown) => (typeof x === 'number' ? x : 0);
  return {
    at, tz: j.timezone,
    now: { t: j.current.time, temp: j.current.temperature_2m, rh: j.current.relative_humidity_2m, rain: j.current.precipitation, wind: j.current.wind_speed_10m, code: j.current.weather_code, isDay: !!j.current.is_day },
    hours: h.time.map((t: string, i: number) => ({ t, temp: n(h.temperature_2m[i]), rh: n(h.relative_humidity_2m[i]), pop: n(h.precipitation_probability?.[i]), rain: n(h.precipitation[i]), wind: n(h.wind_speed_10m[i]), gust: n(h.wind_gusts_10m[i]), code: n(h.weather_code[i]) })),
    days: d.time.map((t: string, i: number) => ({ d: t, max: n(d.temperature_2m_max[i]), min: n(d.temperature_2m_min[i]), rain: n(d.precipitation_sum[i]), pop: n(d.precipitation_probability_max?.[i]), et0: n(d.et0_fao_evapotranspiration[i]), sunrise: d.sunrise[i], sunset: d.sunset[i], code: n(d.weather_code[i]) })),
  };
}

export async function fetchWeather(p: Place, signal?: AbortSignal): Promise<Weather> {
  const r = await fetch(forecastUrl(p.lat, p.lon), { signal });
  if (!r.ok) throw new Error(`weather ${r.status}`);
  return parseForecast(await r.json());
}

export async function searchPlace(q: string, lang: string): Promise<(Place & { region: string })[]> {
  const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${new URLSearchParams({ name: q, count: '8', language: lang === 'hi' ? 'hi' : 'en', format: 'json' })}`);
  if (!r.ok) throw new Error(`places ${r.status}`);
  const j = await r.json();
  return (j.results ?? []).filter((x: any) => x.country_code === 'IN')
    .map((x: any) => ({ name: x.name, lat: x.latitude, lon: x.longitude, region: [x.admin2, x.admin1].filter(Boolean).join(', ') }));
}

export type Sky = 'clear' | 'cloud' | 'fog' | 'rain' | 'storm';
export function sky(code: number): Sky {
  if (code <= 1) return 'clear';
  if (code <= 3) return 'cloud';
  if (code <= 48) return 'fog';
  if (code >= 95) return 'storm';
  return 'rain';
}
