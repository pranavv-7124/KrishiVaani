import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router';
import { cropById, STAGE_NAME, type Soil } from '../data/crops';
import { buildPlan, type Advice } from '../lib/advice';
import { isoDay } from '../lib/agro';
import { fmtDate, LANGS, useT, type L3 } from '../lib/i18n';
import { sky as skyOf, type Weather } from '../lib/weather';
import { clearSample, loadSample } from '../store/sample';
import { setLang, useField, useStore, type Field } from '../store/store';
import { useWeather } from '../store/useWeather';
import { Art, Banner, Myna, petals, type SceneName } from '../ui/art';
import { Ic, Pick, Plot, toast } from '../ui/bits';
import { FieldScene } from '../ui/FieldScene';
import { Go, MORE } from '../ui/Shell';

export default function Today() { const f = useField(); return f ? <Plan f={f} key={f.id} /> : <Welcome />; }

const DOES: { to: string; ic: SceneName | 'mic'; name: L3; what: L3 }[] = [
  { to: '/leaf', ic: 'leaf', name: ['Leaf doctor', 'पत्ती डॉक्टर', 'पान डॉक्टर'], what: ['Photograph a sick leaf. The check runs on your phone, even with no signal.', 'रोगी पत्ती की फ़ोटो लें। जाँच आपके फ़ोन पर ही होती है, बिना नेटवर्क के भी।', 'रोगट पानाचा फोटो घ्या. तपासणी तुमच्या फोनवरच होते, नेटवर्क नसतानाही.'] },
  { to: '/ask', ic: 'mic', name: ['Ask Vaani', 'वाणी से पूछें', 'वाणीला विचारा'], what: ['Speak your question and hear the answer.', 'बोलकर पूछें, सुनकर जवाब पाएँ।', 'बोलून विचारा, ऐकून उत्तर मिळवा.'] },
  { to: '/market', ic: 'market', name: ['Which mandi pays more', 'किस मंडी में ज़्यादा मिलेगा', 'कोणत्या बाजारात जास्त मिळेल'], what: ['See what you take home after transport and fees, next to the support price.', 'भाड़ा और शुल्क काटकर हाथ में क्या आएगा, समर्थन मूल्य के साथ देखें।', 'भाडे आणि शुल्क वजा करून हातात काय येईल ते हमीभावासोबत पाहा.'] },
  { to: '/schemes', ic: 'schemes', name: ['Schemes that fit you', 'आपके लिए योजनाएँ', 'तुमच्यासाठी योजना'], what: ['Three questions, then the schemes you can apply to and the papers to carry.', 'तीन सवाल, फिर कौन-सी योजना मिल सकती है और कौन से कागज़ चाहिए।', 'तीन प्रश्न, मग कोणत्या योजना मिळू शकतात आणि कोणती कागदपत्रे लागतात.'] },
];

function Welcome() {
  const { t, lang } = useT();
  return <>
    <FieldScene growth={0.86} weather={null} idle top={<><b className="num only-narrow" style={{ fontSize: '1.375rem' }}>KrishiVaani</b><LangRow /></>}>
      <div className="hello"><h1>{t(['Ask your field what it needs today', 'अपने खेत से पूछिए, आज क्या चाहिए', 'तुमच्या शेताला विचारा, आज काय हवे'])}</h1><p>{t(['Tell us the crop and the day you sowed it. Every morning you get what to do, and why, from your own weather.', 'फसल और बुवाई की तारीख बताइए। हर सुबह आपके मौसम के हिसाब से क्या करना है और क्यों, यह मिलेगा।', 'पीक आणि पेरणीची तारीख सांगा. रोज सकाळी तुमच्या हवामानानुसार काय करायचे आणि का, ते कळेल.'])}</p>
        </div><div className="row start"><Go to="/fields/new" className="btn sun">{t(['Add my field', 'मेरा खेत जोड़ें', 'माझे शेत जोडा'])}</Go><button className="btn quiet" onClick={() => { loadSample(); scrollTo({ top: 0 }); }}>{t(['Look around a sample farm', 'नमूना खेत देखें', 'नमुना शेत पाहा'])}</button></div>
    </FieldScene>
    <div className="page"><h2 style={{ marginBottom: '.5rem' }}>{t(['Works without adding a field', 'खेत जोड़े बिना भी चलता है', 'शेत न जोडताही चालते'])}</h2><div className="tiles">{DOES.map((d) => <Go key={d.to} to={d.to} className={`tile ${d.ic === 'mic' ? 'vaani' : `b-${d.ic}`}`}>{d.ic === 'mic' ? <Myna mood="talk" /> : <Banner n={d.ic} />}<span className="tile-text"><h3>{t(d.name)}</h3><span>{t(d.what)}</span></span></Go>)}</div>
      <p className="soft small" style={{ marginTop: '2rem' }}>{t(['Free, no sign-in. Your records stay on this phone.', 'मुफ़्त, लॉगिन नहीं। आपका हिसाब इसी फ़ोन में रहता है।', 'मोफत, लॉगिन नाही. तुमचा हिशोब याच फोनमध्ये राहतो.'])}</p></div>
  </>;
  function LangRow() { return <div className="row langs" style={{ gap: '.25rem' }}>{LANGS.map((l) => <button key={l.id} lang={l.id} className="link" style={{ color: 'inherit', padding: '0 .5rem', textDecoration: lang === l.id ? 'underline' : 'none' }} aria-pressed={lang === l.id} onClick={() => void setLang(l.id)}>{l.name}</button>)}</div>; }
}

function Plan({ f }: { f: Field }) {
  const { t, lang } = useT(), { weather, state, retry } = useWeather(f.place), c = cropById(f.crop), dlg = useRef<HTMLDialogElement>(null), nav = useNavigate();
  const { fields, set, editField, toggleTask } = useStore();
  const plan = useMemo(() => (weather ? buildPlan(f, weather, lang) : null), [f, weather, lang]);
  const growth = plan ? (plan.done ? 1 : plan.progress) : 0.5, first = plan?.items[0], rest = plan?.items.slice(1) ?? [];
  const act = (a: Advice) => {
    if (a.action === 'watered') { const old = f.watered; editField(f.id, { watered: isoDay(new Date()) }); toast(t(['Watering saved', 'सिंचाई दर्ज हुई', 'पाणी नोंदवले']), () => editField(f.id, { watered: old })); }
    else if (a.task) { toggleTask(f.id, a.task); toast(t(['Marked done', 'पूरा हुआ', 'पूर्ण झाले']), () => toggleTask(f.id, a.task!)); }
  };
  const Act = ({ a }: { a: Advice }) => a.action === 'leaf' ? <Go to="/leaf" className="btn quiet">{t(['Check a leaf', 'पत्ती जाँचें', 'पान तपासा'])}</Go> : a.action === 'watered' || a.task ? <button className="btn quiet" onClick={(e) => { petals(e.currentTarget); act(a); }}>{a.task ? t(['Mark done', 'हो गया', 'झाले']) : t(['I watered today', 'आज सिंचाई की', 'आज पाणी दिले'])}</button> : null;
  return <>
    <FieldScene crop={f.crop} soil={f.soil} growth={growth} dry={plan ? Math.min(1, plan.water.deficit / plan.water.limit) : 0.5} weather={weather} plan={plan} top={<>
      <button className="pick" style={{ color: 'inherit' }} onClick={() => dlg.current?.showModal()} aria-haspopup="dialog"><b>{f.name}<Ic n="down" /></b><span className="small">{t(c.name)}{plan && <>, {t(['day {n}', '{n}वाँ दिन', 'दिवस {n}'], { n: plan.das })}<br />{t(STAGE_NAME[plan.stage])}</>}{f.sample && <><br /><span className="tag season">{t(['Sample farm', 'नमूना खेत', 'नमुना शेत'])}</span></>}</span></button>
      <div className="temp">{weather && <><b>{Math.round(weather.now.temp)}°</b><span>{f.place.name}</span></>}</div></>}>
      <div className={`now${first?.level === 2 ? ' hot' : ''}`} aria-live="polite">
        {first ? <><h1>{first.title}</h1><p>{first.body}</p>{first.why && <p className="small">{first.why}</p>}<div className="row"><Act a={first} /></div></> : state === 'failed' ? <><h1>{t(['Weather is out of reach', 'मौसम नहीं मिल रहा', 'हवामान मिळत नाही'])}</h1><p>{t(['The daily plan needs a forecast. Connect once and it will keep working for three days.', 'रोज़ की योजना के लिए मौसम चाहिए। एक बार इंटरनेट जोड़ें, फिर तीन दिन बिना नेटवर्क चलेगा।', 'रोजच्या नियोजनाला हवामान लागते. एकदा इंटरनेट जोडा, मग तीन दिवस नेटवर्कशिवाय चालेल.'])}</p><div className="row"><button className="btn" onClick={retry}>{t(['Try again', 'फिर कोशिश करें', 'पुन्हा प्रयत्न करा'])}</button><Go to="/ask" className="btn quiet">{t(['Ask Vaani', 'वाणी से पूछें', 'वाणीला विचारा'])}</Go></div></> : <><h1>{t(['Reading the weather', 'मौसम देख रहे हैं', 'हवामान पाहत आहोत'])}</h1><p className="wait"><i /><i /><i /></p></>}
      </div>
    </FieldScene>
    {plan && weather && <div className="page">
      {state === 'stale' && <p className="note" style={{ marginBottom: '1.5rem' }}>{t(['No connection. This plan uses the forecast saved on {d}.', 'इंटरनेट नहीं है। यह योजना {d} के सहेजे मौसम से बनी है।', 'इंटरनेट नाही. हे नियोजन {d} च्या साठवलेल्या हवामानावर आधारित आहे.'], { d: fmtDate(isoDay(new Date(weather.at)), lang) })}</p>}
      <div className="today"><section><h2>{t(['Also today', 'आज और भी', 'आज आणखी'])}</h2><ul className="plan" style={{ marginTop: '1rem' }}>{rest.map((a) => <li key={a.id}><Art n={a.icon} className="lg" /><div><h3>{a.title}</h3><p>{a.body}</p>{a.why && <p className="why">{a.why}</p>}<div className="row"><Act a={a} /></div></div></li>)}</ul></section>
        <aside className="stack lg" style={{ alignContent: 'start' }}>{!plan.done && <Tank f={f} pct={plan.water.deficit / plan.water.limit} soil={f.soil} known={plan.water.known} growth={growth} />}<Week w={weather} today={plan.today} /></aside></div>
      {f.sample && <p className="note" style={{ marginTop: '2.5rem' }}>{t(['This is a pretend farm near Nashik with the real weather there.', 'यह नासिक के पास का नमूना खेत है, मौसम वहाँ का असली है।', 'हे नाशिकजवळचे नमुना शेत आहे, हवामान तिथले खरे आहे.'])} <button className="link" onClick={() => { clearSample(); nav('/fields/new'); }}>{t(['Clear it and add my own', 'इसे हटाकर अपना खेत जोड़ें', 'हे काढून माझे शेत जोडा'])}</button></p>}
    </div>}
    <dialog ref={dlg} onClick={(e) => e.target === e.currentTarget && dlg.current?.close()} aria-label={t(['Choose a field', 'खेत चुनें', 'शेत निवडा'])}><h2>{t(['Your fields', 'आपके खेत', 'तुमची शेते'])}</h2><div className="stack" style={{ marginTop: '1rem' }}><Pick label={t(['Fields', 'खेत', 'शेते'])} options={fields.map((x) => ({ id: x.id, name: `${x.name}, ${t(cropById(x.crop).name)}` }))} value={f.id} onChange={(id) => { dlg.current?.close(); set({ current: id }); }} /><div className="row"><Go to="/fields/new" className="btn">{t(['Add a field', 'खेत जोड़ें', 'शेत जोडा'])}</Go><button className="btn quiet" onClick={() => dlg.current?.close()}>{t(['Close', 'बंद करें', 'बंद करा'])}</button></div></div></dialog>
  </>;
}

const SAND: Record<Soil, string> = { black: '#5a4c46', loam: '#8f6a48', red: '#9c5238', sandy: '#b48f60' };
function Tank({ f, pct, soil, known, growth }: { f: Field; pct: number; soil: Soil; known: boolean; growth: number }) {
  const { t, lang } = useT(), left = Math.max(0, Math.min(1, 1 - pct)), editField = useStore((s) => s.editField), today = isoDay(new Date());
  return <section className="stack" style={{ gap: '.75rem' }}><h2>{t(['Water left in the soil', 'मिट्टी में बचा पानी', 'जमिनीत उरलेले पाणी'])}</h2>
    <div className="soil"><Plot crop={cropById(f.crop)} growth={Math.max(0.05, growth)} soil={soil} /><div className="tank" style={{ background: SAND[soil] }}><div className="fill" style={{ height: `${18 + left * 70}%` }} /><div className="mark" style={{ bottom: '18%', transform: 'translateY(100%)' }}>{t(['water here', 'यहाँ सिंचाई करें', 'इथे पाणी द्या'])}</div><strong>{Math.round(left * 100)}%</strong><svg className="roots" viewBox="0 0 300 110" preserveAspectRatio="none" aria-hidden="true">{[34, 78, 122, 166, 210, 254].map((x, i) => { const k = 18 + 82 * Math.min(1, growth * 1.5) * (0.8 + (i % 3) * 0.1); return <path key={x} d={`M${x} 0q4 ${k * 0.4} -2 ${k}M${x} ${k * 0.15}q12 ${k * 0.18} 18 ${k * 0.5}M${x} ${k * 0.22}q-12 ${k * 0.18} -16 ${k * 0.46}M${x + 2} ${k * 0.45}q9 ${k * 0.12} 11 ${k * 0.34}`} />; })}</svg></div></div>
    <label className="fld"><span>{known && f.watered ? t(['Last watered on {d}', 'पिछली सिंचाई {d}', 'मागील पाणी {d}'], { d: fmtDate(f.watered, lang) }) : t(['When did you last water it?', 'पिछली सिंचाई कब की?', 'मागील पाणी कधी दिले?'])}</span><input type="date" max={today} min={f.sown} value={f.watered ?? ''} onChange={(e) => e.target.value && e.target.value <= today && editField(f.id, { watered: e.target.value })} /></label></section>;
}
function Week({ w, today }: { w: Weather; today: string }) {
  const { t, lang } = useT(), days = w.days.filter((d) => d.d >= today), lo = Math.min(...days.map((d) => d.min)), hi = Math.max(...days.map((d) => d.max)), sp = Math.max(1, hi - lo);
  return <section><h2 style={{ marginBottom: '.5rem' }}>{t(['The week ahead', 'आने वाला हफ़्ता', 'पुढचा आठवडा'])}</h2><ul className="week">{days.map((d) => { const a = (d.min - lo) / sp, b = (d.max - lo) / sp, W = Math.max(0.05, b - a); return <li key={d.d}><Art n={{ clear: 'sun' }[skyOf(d.code) as string] ?? skyOf(d.code)} /><span>{d.d === today ? t(['Today', 'आज', 'आज']) : fmtDate(d.d, lang, { weekday: 'long' })}</span><span className="small" style={{ display: 'grid', gridTemplateColumns: '2.1rem 1fr 2.1rem', alignItems: 'center', gap: '.4rem' }}><span className="soft">{Math.round(d.min)}°</span><span className="bar"><i style={{ left: `${a * 100}%`, width: `${W * 100}%`, ['--full' as string]: `${100 / W}%`, ['--pos' as string]: `${W >= 1 ? 0 : (a / (1 - W)) * 100}%` }} /></span><span style={{ textAlign: 'right' }}>{Math.round(d.max)}°</span></span><span className="wet">{d.rain >= 0.5 && d.pop >= 25 ? `${d.rain < 10 ? d.rain.toFixed(1) : Math.round(d.rain)} mm` : ''}</span></li>; })}</ul></section>;
}
export { MORE };
