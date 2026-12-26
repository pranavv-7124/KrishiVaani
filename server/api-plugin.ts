import type { Connect, Plugin } from 'vite';
/** Runs the /api functions inside the Vite server, so one command starts everything. */
export function api(load: (name: string) => Promise<Record<string, unknown>>): Plugin {
  const mw: Connect.NextHandleFunction = async (req, res, next) => {
    const m = /^\/api\/([a-z]+)(?:\?|$)/.exec(req.url ?? ''); if (!m) return next();
    try {
      const fn = (await load(m[1]).catch(() => null))?.[req.method ?? 'GET'] as ((r: Request) => Promise<Response>) | undefined;
      if (!fn) { res.statusCode = 404; return res.end(); }
      const chunks: Buffer[] = []; for await (const c of req) chunks.push(c as Buffer);
      const r = await fn(new Request(`http://localhost${req.url}`, { method: req.method, headers: req.headers as Record<string, string>, body: chunks.length ? Buffer.concat(chunks) : undefined }));
      res.statusCode = r.status; r.headers.forEach((v, k) => res.setHeader(k, v));
      if (r.body) for await (const c of r.body as unknown as AsyncIterable<Uint8Array>) res.write(c);
      res.end();
    } catch (e) { console.error(e); res.statusCode = 500; res.end(); }
  };
  return { name: 'api', configureServer: (s) => { s.middlewares.use(mw); }, configurePreviewServer: (s) => { s.middlewares.use(mw); } };
}
