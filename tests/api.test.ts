import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { POST as ask } from '../api/ask';
import { POST as diagnose } from '../api/diagnose';
import { GET as mandi } from '../api/mandi';
let n = 0;
const post = (b: unknown) => new Request('http://x/api', { method: 'POST', body: JSON.stringify(b), headers: { 'x-forwarded-for': `10.0.0.${n++}` } });
beforeEach(() => { process.env.GEMINI_API_KEY = 'k'; process.env.DATA_GOV_IN_KEY = 'd'; });
afterEach(() => vi.unstubAllGlobals());

it('says so when no key is set', async () => { delete process.env.GEMINI_API_KEY; expect((await ask(post({ question: 'hi' }))).status).toBe(503); });
it('streams plain text, even when an event is cut in half, and hides thoughts', async () => {
  const ev = (t: string, thought = false) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t, thought }] } }] })}\r\n\r\n`;
  const all = new TextEncoder().encode(ev('secret', true) + ev('नमस्ते ') + ev('Water tomorrow.'));
  const f = vi.fn(async () => new Response(new ReadableStream({ start(c) { for (let i = 0; i < all.length; i += 7) c.enqueue(all.slice(i, i + 7)); c.close(); } })));
  vi.stubGlobal('fetch', f);
  const r = await ask(post({ question: 'when to water', language: 'Hindi', context: 'x' }));
  expect(await r.text()).toBe('नमस्ते Water tomorrow.');
});
it('falls back to the second model when the first is over quota', async () => {
  const urls: string[] = [];
  vi.stubGlobal('fetch', vi.fn(async (u: string) => { urls.push(u); return urls.length === 1 ? new Response('', { status: 429 }) : new Response('data: {"candidates":[{"content":{"parts":[{"text":"ok"}]}}]}\n'); }));
  expect(await (await ask(post({ question: 'q' }))).text()).toBe('ok'); expect(urls[1]).toContain('lite');
});
it('rejects anything that is not an image', async () => { expect((await diagnose(post({ image: 'data:text/html;base64,AAAA' }))).status).toBe(400); });
it('cleans what the photo model returns', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ candidates: [{ content: { parts: [{ text: JSON.stringify({ problem: 'Rust', certainty: 'sure', urgency: 9, now: ['a', 2, 'b'], later: null, signs: 's' }) }] } }] })));
  expect(await (await diagnose(post({ image: 'data:image/jpeg;base64,AAAA' }))).json()).toMatchObject({ problem: 'Rust', certainty: 'low', urgency: 3, now: ['a', 'b'], later: [] });
});
it('reads mandi rows in either spelling and drops empty prices', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ records: [{ state: 'Maharashtra', market: 'Pune', modal_price: '2,400', min_price: '2000', max_price: '2600' }, { State: 'Maharashtra', Market: 'Baramati', Modal_Price: 2550 }, { state: 'Maharashtra', market: 'Z', modal_price: 0 }] })));
  const j = await (await mandi(new Request('http://x/api/mandi?commodity=Wheat&state=Maharashtra'))).json();
  expect(j.rows.map((r: { market: string }) => r.market)).toEqual(['Baramati', 'Pune']);
});
it('limits a flood of requests', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('data: {}\n')));
  let last = 0; for (let i = 0; i < 14; i++) last = (await ask(new Request('http://x', { method: 'POST', body: '{"question":"q"}', headers: { 'x-forwarded-for': '9.9.9.9' } }))).status;
  expect(last).toBe(429);
});
