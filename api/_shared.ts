/** Shared by the serverless functions. Standard Request and Response, so they run on Vercel and in the dev server. */
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers } });

const seen = new Map<string, number[]>();
/** A small per-instance limit. It slows casual abuse of the free quota; it is not a security boundary. */
export function limited(req: Request, max: number, windowMs = 60_000): boolean {
  const ip = (req.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim(), now = Date.now();
  const list = (seen.get(ip) ?? []).filter((t) => now - t < windowMs);
  list.push(now); seen.set(ip, list);
  if (seen.size > 5000) seen.clear();
  return list.length > max;
}
export async function body<T>(req: Request, maxBytes: number): Promise<T | null> {
  if (Number(req.headers.get('content-length') ?? 0) > maxBytes) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try { const v = JSON.parse(text); return v && typeof v === 'object' ? (v as T) : null; } catch { return null; }
}
export const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Tried in order: the second takes over when the first is busy or over its free quota. */
export const models = () => (process.env.GEMINI_MODEL ? [process.env.GEMINI_MODEL] : ['gemini-3.8-flash', 'gemini-3.5-flash-lite']);
export async function gemini(method: 'generateContent' | 'streamGenerateContent', payload: unknown, signal?: AbortSignal): Promise<Response> {
  let last: Response | null = null;
  for (const m of models()) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:${method}${method === 'streamGenerateContent' ? '?alt=sse' : ''}`, {
      method: 'POST', signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY! }, body: JSON.stringify(payload),
    });
    if (r.ok) return r;
    last = r;
    if (![404, 429, 500, 503].includes(r.status)) break;
  }
  return last!;
}
