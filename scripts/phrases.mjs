// Lists every [English, Hindi, Marathi] phrase in the code, and what src/locales still lacks. Usage: node scripts/phrases.mjs [--check]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { parseAst } from 'vite';
const files = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : []; });
export const all = new Map();
const text = (n) => (n?.type === 'Literal' && typeof n.value === 'string' ? n.value : n?.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : null);
const walk = (n) => {
  if (!n || typeof n !== 'object') return; if (Array.isArray(n)) return n.forEach(walk);
  if (n.type === 'ArrayExpression' && n.elements.length === 3) { const v = n.elements.map(text); if (v.every((x) => x !== null) && /[\u0900-\u097f]/.test(v[1] + v[2])) all.set(v[0], v); }
  Object.values(n).forEach(walk);
};
for (const p of files('src')) walk(parseAst(readFileSync(p, 'utf8'), { lang: p.endsWith('x') ? 'tsx' : 'ts' }));
const slots = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join();
let bad = 0;
for (const l of ['gu', 'pa', 'te']) {
  const d = JSON.parse(readFileSync(`src/locales/${l}.json`, 'utf8')), miss = [...all.keys()].filter((k) => !d[k]), extra = Object.keys(d).filter((k) => !all.has(k)), slot = Object.entries(d).filter(([k, v]) => all.has(k) && slots(k) !== slots(v)).map(([k]) => k);
  console.log(l, 'missing', miss.length, 'unused', extra.length, 'broken blanks', slot.length, slot.slice(0, 5)); bad += miss.length + slot.length;
}
if (process.argv.includes('--check') && bad) process.exit(1);
if (process.argv.includes('--list')) [...all.keys()].forEach((k, i) => console.log(`${i}|${k}`));
