import { useEffect, useMemo, useRef, useState } from 'react';
import { cropById } from '../data/crops';
import { buildPlan } from '../lib/advice';
import { answer } from '../lib/handbook';
import { LANGS, loadLang, useT, VOICE, type L3, type Lang } from '../lib/i18n';
import { mspOf, MSP_SOURCE } from '../data/msp';
import { SCHEMES } from '../data/schemes';
import { useHealth } from '../lib/online';
import { canListen, hush, listen, speak, type HearError } from '../lib/speech';
import { uid, useField, useStore, type Msg } from '../store/store';
import { useWeather } from '../store/useWeather';
import { Banner, Myna } from '../ui/art';
import { Ic } from '../ui/bits';
import { Go } from '../ui/Shell';

const TRY: L3[] = [['Can I spray today?', 'क्या आज छिड़काव कर सकता हूँ?', 'आज फवारणी करू का?'], ['When should I water?', 'सिंचाई कब करूँ?', 'पाणी कधी द्यावे?'], ['How much urea do I need?', 'कितना यूरिया डालूँ?', 'युरिया किती टाकू?'], ['When does the next PM-KISAN payment come?', 'पीएम किसान की अगली किस्त कब आएगी?', 'पीएम किसानचा पुढचा हप्ता कधी येईल?']];
const PLACE: Record<string, L3> = { '/': ['See today’s plan', 'आज की योजना देखें', 'आजचे नियोजन पाहा'], '/leaf': ['Open Leaf doctor', 'पत्ती डॉक्टर खोलें', 'पान डॉक्टर उघडा'], '/market': ['Compare mandis', 'मंडियों की तुलना करें', 'बाजारांची तुलना करा'], '/schemes': ['Open Schemes', 'योजनाएँ खोलें', 'योजना उघडा'], '/tools': ['Open Calculators', 'कैलकुलेटर खोलें', 'गणकयंत्रे उघडा'], '/help': ['See helplines', 'हेल्पलाइन देखें', 'हेल्पलाइन पाहा'], '/fields/new': ['Add my field', 'मेरा खेत जोड़ें', 'माझे शेत जोडा'] };
const HEAR: Record<HearError, L3> = { blocked: ['The microphone is blocked. Allow it in the browser’s site settings, or type below.', 'माइक बंद है। ब्राउज़र की साइट सेटिंग में अनुमति दें, या नीचे लिखें।', 'माइक बंद आहे. ब्राउझरच्या साइट सेटिंगमध्ये परवानगी द्या, किंवा खाली लिहा.'], silent: ['I did not hear anything. Hold the phone closer and tap again.', 'कुछ सुनाई नहीं दिया। फ़ोन पास लाएँ और फिर दबाएँ।', 'काही ऐकू आले नाही. फोन जवळ धरा आणि पुन्हा दाबा.'], network: ['Listening needs a connection on this phone. Type your question instead.', 'इस फ़ोन पर सुनने के लिए इंटरनेट चाहिए। सवाल लिखकर पूछें।', 'या फोनवर ऐकण्यासाठी इंटरनेट लागते. प्रश्न लिहून विचारा.'] };

export default function Ask() {
  const { t, lang } = useT(), { chat, voice, speak: aloud, set, scans } = useStore(), field = useField(), { weather } = useWeather(field?.place), online = useHealth();
  const [text, setText] = useState(''), [hearing, setHearing] = useState(false), [talking, setTalking] = useState(false), [busy, setBusy] = useState(false), [live, setLive] = useState<string | null>(null), [err, setErr] = useState(''), stop = useRef<(() => void) | null>(null), end = useRef<HTMLDivElement>(null), abort = useRef<AbortController | null>(null);
  const book = (LANGS.some((l) => l.id === voice) ? voice : lang) as Lang; // the handbook covers the six screen languages
  const plan = useMemo(() => (field && weather ? buildPlan(field, weather, book) : null), [field, weather, book]), v = VOICE.find((x) => x.id === voice) ?? VOICE[0];
  useEffect(() => () => { stop.current?.(); abort.current?.abort(); hush(); }, []);
  useEffect(() => { if (chat.length || live) end.current?.scrollIntoView({ block: 'end', behavior: live ? 'auto' : 'smooth' }); }, [chat.length, live]);

  /** What the online model is allowed to rely on. It is told to use these numbers and not its own. */
  const context = () => {
    const en = field && weather ? buildPlan(field, weather, 'en') : null, c = field && cropById(field.crop), m = mspOf(c?.msp), last = scans[0];
    return [field && c && `Field: ${c.name[0]}, sown ${field.sown}, ${field.acres} acres, ${field.soil} soil, near ${field.place.name}.${en ? ` Day ${en.das}, stage ${en.stage}.` : ''}`, en && `Advice calculated for today (${en.today}):\n${en.items.map((i) => `- ${i.title}. ${i.body} ${i.why ?? ''}`).join('\n')}`,
      weather && en && `Forecast: ${weather.days.filter((d) => d.d >= en.today).map((d) => `${d.d} ${Math.round(d.min)}-${Math.round(d.max)}C rain ${d.rain}mm (${d.pop}%)`).join('; ')}`, m && `MSP ${m.name[0]}: Rs ${m.price}/quintal, marketing season ${MSP_SOURCE[m.season].year}.`, last && `Last leaf check: ${last.disease} on ${last.crop}, score ${Math.round(last.score * 100)}%.`,
      `Schemes checked December 2026:\n${SCHEMES.map((s) => `- ${s.name[0]}: ${s.give[0]}. ${s.detail[0]} ${s.statusText[0]}`).join('\n')}`].filter(Boolean).join('\n\n');
  };
  const say = (x: string, l: string) => { const ok = speak(x, l, () => setTalking(false)); setTalking(ok); return ok; };
  const put = (m: Omit<Msg, 'id' | 'at'>) => useStore.setState((s) => ({ chat: [...s.chat, { ...m, id: uid(), at: Date.now() }].slice(-60) }));
  const finish = (m: Omit<Msg, 'id' | 'at' | 'from'>) => { put({ from: 'vaani', ...m }); const sp = m.via === 'book' ? LANGS.find((l) => l.id === book)! : v; if (aloud && !say(m.text, sp.speech)) setErr(t(['This phone has no {l} voice installed, so I can only write the answer.', 'इस फ़ोन में {l} आवाज़ नहीं है, इसलिए जवाब केवल लिखा मिलेगा।', 'या फोनमध्ये {l} आवाज नाही, म्हणून उत्तर फक्त लिहून मिळेल.'], { l: sp.name })); };
  async function send(q: string) {
    q = q.trim(); if (!q || busy) return; hush(); setErr(''); setText(''); setBusy(true); put({ from: 'me', text: q });
    const local = () => { const r = answer(q, book, { field, plan, weather }); finish({ text: r.text, via: 'book', links: r.links }); };
    if (online?.ai && navigator.onLine) {
      let got = '';
      try {
        abort.current = new AbortController(); setLive('');
        const r = await fetch('/api/ask', { method: 'POST', signal: abort.current.signal, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ question: q, language: v.english, context: context(), history: chat.slice(-6).map(({ from, text: x }) => ({ from, text: x })) }) });
        if (!r.ok || !r.body) throw new Error(String(r.status));
        const rd = r.body.getReader(), d = new TextDecoder(); for (;;) { const { done, value } = await rd.read(); if (done) break; got += d.decode(value, { stream: true }); setLive(got); }
        if (!got.trim()) throw new Error('empty'); finish({ text: got.trim(), via: 'ai' });
      } catch { if (abort.current?.signal.aborted) return; if (got.trim().length > 40) finish({ text: got.trim(), via: 'ai' }); else local(); }
      setLive(null);
    } else local();
    setBusy(false);
  }
  const mic = () => {
    if (hearing) { stop.current?.(); return; } hush(); setErr(''); if (!canListen) return setErr(t(['This browser cannot listen. Chrome can. You can also type below.', 'यह ब्राउज़र सुन नहीं सकता, क्रोम सुन सकता है। नीचे लिख भी सकते हैं।', 'हा ब्राउझर ऐकू शकत नाही, क्रोम ऐकू शकतो. खाली लिहूही शकता.']));
    let final = ''; setHearing(true); setText('');
    try { stop.current = listen(v.speech, { text: (s, f) => { setText(s); if (f) final = s; }, error: (e) => setErr(t(HEAR[e])), end: () => { setHearing(false); if (final) void send(final); } }); } catch { setHearing(false); }
  };
  const LangPick = <select className="inp" style={{ width: 'auto', minHeight: 44 }} aria-label={t(['Vaani’s language', 'वाणी की भाषा', 'वाणीची भाषा'])} value={voice} onChange={(e) => { const v = e.target.value; void loadLang(v as Lang).catch(() => {}).then(() => set({ voice: v })); }}>{VOICE.filter((x) => online?.ai || LANGS.some((l) => l.id === x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>;
  const fresh = !chat.length && live === null;
  return <div className={`ask${fresh ? ' fresh' : ''}`}>{fresh && <div className="ask-sky"><Banner n="home" /></div>}
    <div className="row" style={{ justifyContent: 'space-between' }}>{LangPick}<div className="row"><button className="chip" aria-pressed={aloud} onClick={() => { if (aloud) hush(); set({ speak: !aloud }); }}><span className="row" style={{ gap: '.4rem' }}><Ic n="speak" />{t(['Read aloud', 'बोलकर सुनाएँ', 'वाचून दाखवा'])}</span></button>{chat.length > 0 && <button className="link" onClick={() => { hush(); set({ chat: [] }); }}>{t(['Clear', 'साफ़ करें', 'साफ करा'])}</button>}</div></div>
    {!chat.length && live === null ? <div className="opener"><h1>{hearing ? t(['Listening', 'सुन रही हूँ', 'ऐकत आहे']) : t(['What do you want to know?', 'क्या जानना चाहते हैं?', 'काय जाणून घ्यायचे आहे?'])}</h1><div className="perch"><Myna mood={hearing ? 'listen' : 'rest'} /><button className="bigmic" style={{ ['--vol' as string]: hearing ? 0.6 : 0 }} onClick={mic} aria-label={hearing ? t(['Stop', 'रोकें', 'थांबवा']) : t(['Speak', 'बोलें', 'बोला'])}><Ic n={hearing ? 'stop' : 'mic'} /></button></div><p className="soft">{text || t(['Tap and speak, or try one of these', 'दबाकर बोलें, या इनमें से कोई पूछें', 'दाबून बोला, किंवा यापैकी एक विचारा'])}</p><div className="chips">{TRY.map((q) => <button key={q[0]} className="chip" onClick={() => void send(t(q))}>{t(q)}</button>)}</div></div>
      : <div className="talk" role="log" aria-live="polite">{chat.map((m, i) => m.from === 'me' ? <p key={m.id} className="me pop">{m.text}</p> : <div key={m.id} className="her pop"><Myna mood={talking && i === chat.length - 1 ? 'talk' : 'rest'} />{m.text}<footer>{m.links?.filter((l) => PLACE[l]).map((l) => <Go key={l} to={l}>{t(PLACE[l])}</Go>)}<button className="link small" onClick={() => say(m.text, v.speech)}>{t(['Hear it', 'सुनें', 'ऐका'])}</button><span>{m.via === 'ai' ? t(['Written by AI from your field’s data. Check before you spend.', 'आपके खेत के आँकड़ों से एआई का जवाब। ख़र्च से पहले जाँचें।', 'तुमच्या शेताच्या माहितीवरून एआयचे उत्तर. खर्चाआधी तपासा.']) : t(['From KrishiVaani’s handbook', 'कृषिवाणी की पुस्तिका से', 'कृषिवाणीच्या पुस्तिकेतून'])}</span></footer></div>)}{live !== null && <div className="her"><Myna mood={live ? 'talk' : 'think'} />{live || <span className="wait" aria-label={t(['Thinking', 'सोच रही हूँ', 'विचार करत आहे'])}><i /><i /><i /></span>}</div>}<div ref={end} style={{ scrollMarginBottom: '9rem' }} /></div>}
    <div className="composer">{err && <p className="note" role="alert">{err}</p>}<form onSubmit={(e) => { e.preventDefault(); void send(text); }}><input className="inp" value={text} maxLength={600} onChange={(e) => setText(e.target.value)} placeholder={hearing ? t(['Listening', 'सुन रही हूँ', 'ऐकत आहे']) : t(['Type a question', 'सवाल लिखें', 'प्रश्न लिहा'])} aria-label={t(['Your question', 'आपका सवाल', 'तुमचा प्रश्न'])} />{(text || (!chat.length && live === null)) && !hearing ? <button className="round" disabled={busy || !text.trim()} aria-label={t(['Send', 'भेजें', 'पाठवा'])}><Ic n="send" /></button> : <button type="button" className="round" onClick={mic} disabled={busy} aria-label={hearing ? t(['Stop', 'रोकें', 'थांबवा']) : t(['Speak', 'बोलें', 'बोला'])}><Ic n={hearing ? 'stop' : 'mic'} /></button>}</form></div>
  </div>;
}
