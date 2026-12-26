/** Season jobs as a calendar file with a 6 am reminder. Works on every phone, with no app running. */
import { cropById } from '../data/crops';
import type { Field } from '../store/store';
import { taskText } from './advice';
import { addDays, calendar, isoDay } from './agro';
import type { Lang } from './text';
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
/** Calendar lines may hold 75 bytes; Indian scripts use three a letter, so count bytes and never split one. */
function fold(line: string): string {
  const enc = new TextEncoder(), out: string[] = []; let cur = '', n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; }
  return [...out, cur].join('\r\n');
}
export function toIcs(f: Field, l: Lang, now = new Date()): string {
  const today = isoDay(now), stamp = now.toISOString().replace(/[-:]|\.\d+/g, ''), d = (x: string) => x.replaceAll('-', '');
  const ev = calendar(cropById(f.crop), f.sown).filter((k) => k.date >= today && !f.done.includes(k.id)).flatMap((k) => { const x = taskText(f, k, l); return ['BEGIN:VEVENT', `UID:${f.id}-${k.id}@krishivaani`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d(k.date)}`, `DTEND;VALUE=DATE:${d(addDays(k.date, 1))}`, `SUMMARY:${esc(`${f.name}: ${x.title}`)}`, `DESCRIPTION:${esc(x.body)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(x.title)}`, 'TRIGGER;RELATED=START:PT6H', 'END:VALARM', 'END:VEVENT']; });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KrishiVaani//Season//EN', 'CALSCALE:GREGORIAN', ...ev, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
export function saveFile(name: string, text: string, type: string) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
