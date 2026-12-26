/** Listening and speaking through the browser. Chrome on Android covers all ten languages; others vary. */
/* eslint-disable @typescript-eslint/no-explicit-any */
const W = typeof window === 'undefined' ? ({} as any) : (window as any);
const Rec = W.SpeechRecognition ?? W.webkitSpeechRecognition;
export const canListen = !!Rec, canSpeak = 'speechSynthesis' in W;
export type HearError = 'blocked' | 'silent' | 'network';
export function listen(lang: string, on: { text: (s: string, final: boolean) => void; end: () => void; error: (e: HearError) => void }): () => void {
  const r = new Rec(); r.lang = lang; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onresult = (e: any) => { const s = Array.from(e.results as any[]).map((x: any) => x[0].transcript).join(' ').trim(); on.text(s, e.results[e.results.length - 1].isFinal); };
  r.onerror = (e: any) => { if (e.error !== 'aborted') on.error(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'blocked' : e.error === 'network' ? 'network' : 'silent'); };
  r.onend = on.end; r.start(); return () => r.stop();
}
let voices: SpeechSynthesisVoice[] = [];
if (canSpeak) { const load = () => { voices = speechSynthesis.getVoices(); }; load(); speechSynthesis.addEventListener?.('voiceschanged', load); }
export const voiceFor = (lang: string) => voices.find((v) => v.lang.replace('_', '-') === lang) ?? voices.find((v) => v.lang.startsWith(lang.slice(0, 2))) ?? (lang.startsWith('mr') ? voices.find((v) => v.lang.startsWith('hi')) : undefined);
/** False when the phone has no voice for the language, so the page can say so. */
export function speak(text: string, lang: string, done?: () => void): boolean {
  if (!canSpeak) return false; speechSynthesis.cancel(); const v = voiceFor(lang); if (voices.length && !v) return false;
  // Long text is cut off by some engines, so read it a sentence at a time.
  const parts = text.replace(/1800-180-1551/g, '1 8 0 0, 1 8 0, 1 5 5 1').match(/[^.!?।\n]+[.!?।\n]*/g) ?? [text];
  parts.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.lang = v?.lang ?? lang; if (v) u.voice = v; u.rate = 0.95; if (i === parts.length - 1) u.onend = () => done?.(); speechSynthesis.speak(u); });
  return true;
}
export const hush = () => { if (canSpeak) speechSynthesis.cancel(); };
/** Loudness of the microphone, 0 to 1, for the ring around the button. */
export async function meter(cb: (v: number) => void): Promise<() => void> {
  const s = await navigator.mediaDevices.getUserMedia({ audio: true }), a = new AudioContext(), n = a.createAnalyser(); n.fftSize = 512; a.createMediaStreamSource(s).connect(n);
  const b = new Uint8Array(n.fftSize); let id = 0; const f = () => { n.getByteTimeDomainData(b); let m = 0; for (const x of b) m += (x - 128) ** 2; cb(Math.min(1, Math.sqrt(m / b.length) / 38)); id = requestAnimationFrame(f); }; f();
  return () => { cancelAnimationFrame(id); s.getTracks().forEach((t) => t.stop()); void a.close(); };
}
