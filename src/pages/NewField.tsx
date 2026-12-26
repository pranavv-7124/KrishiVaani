import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CROPS, SOILS, cropById, type CropId, type Soil } from '../data/crops';
import { sowNow } from '../lib/advice';
import { addDays, isoDay, LAND } from '../lib/agro';
import { useT, type L3 } from '../lib/i18n';
import { searchPlace, type Place } from '../lib/weather';
import { clearSample } from '../store/sample';
import { useStore } from '../store/store';
import { Ic, Num, Page, Plant, toast } from '../ui/bits';

const UNITS: { id: keyof typeof LAND; name: L3 }[] = [{ id: 'acre', name: ['acre', 'एकड़', 'एकर'] }, { id: 'guntha', name: ['guntha', 'गुंठा', 'गुंठा'] }, { id: 'hectare', name: ['hectare', 'हेक्टेयर', 'हेक्टर'] }, { id: 'bighaUP', name: ['bigha (UP)', 'बीघा (उ.प्र.)', 'बिघा (उ.प्र.)'] }, { id: 'bighaGJ', name: ['bigha (Gujarat)', 'बीघा (गुजरात)', 'बिघा (गुजरात)'] }, { id: 'bighaWB', name: ['bigha (Bengal)', 'बीघा (बंगाल)', 'बिघा (बंगाल)'] }];
const TONE: Record<Soil, string> = { black: '#4b403c', loam: '#96704b', red: '#a65638', sandy: '#c9a672' };

export default function NewField() {
  const { t, lang } = useT(), nav = useNavigate(), today = isoDay(new Date()), add = useStore((s) => s.addField), count = useStore((s) => s.fields.filter((f) => !f.sample).length);
  const [step, setStep] = useState(0), [crop, setCrop] = useState<CropId | null>(null), [sown, setSown] = useState(''), [size, setSize] = useState(1), [unit, setUnit] = useState<keyof typeof LAND>('acre'), [soil, setSoil] = useState<Soil | null>(null), [name, setName] = useState('');
  const [q, setQ] = useState(''), [found, setFound] = useState<(Place & { region: string })[] | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState('');
  const go = (n: number) => { setStep(n); scrollTo({ top: 0, behavior: 'smooth' }); };
  const now = sowNow(Number(today.slice(5, 7))).map((c) => c.id), list = [...CROPS].sort((a, b) => Number(now.includes(b.id)) - Number(now.includes(a.id)));
  const save = (place: Place, exact = false) => {
    clearSample();
    add({ name: name.trim() || t(['Field {n}', 'खेत {n}', 'शेत {n}'], { n: count + 1 }), crop: crop!, sown, acres: Math.round(((size * LAND[unit]) / LAND.acre) * 100) / 100, soil: soil!, place, exact });
    toast(t(['Field added', 'खेत जुड़ गया', 'शेत जोडले'])); nav('/', { viewTransition: true });
  };
  const locate = () => {
    setErr(''); if (!navigator.geolocation) return setErr(t(['This phone cannot share its location. Search for your village instead.', 'यह फ़ोन जगह नहीं बता सकता। अपना गाँव खोजें।', 'हा फोन ठिकाण सांगू शकत नाही. तुमचे गाव शोधा.']));
    setBusy(true); navigator.geolocation.getCurrentPosition((p) => save({ name: t(['My field', 'मेरा खेत', 'माझे शेत']), lat: p.coords.latitude, lon: p.coords.longitude }, true), () => { setBusy(false); setErr(t(['Location was not shared. Search for your village or town below.', 'जगह साझा नहीं हुई। नीचे अपना गाँव या कस्बा खोजें।', 'ठिकाण मिळाले नाही. खाली तुमचे गाव किंवा शहर शोधा.'])); }, { timeout: 12_000, maximumAge: 600_000 });
  };
  const search = async (e: React.FormEvent) => { e.preventDefault(); if (q.trim().length < 2) return; setBusy(true); setErr(''); try { setFound(await searchPlace(q.trim(), lang)); } catch { setErr(t(['Could not search. Check the connection and try again.', 'खोज नहीं हो पाई। इंटरनेट देखें और फिर कोशिश करें।', 'शोधता आले नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.'])); } setBusy(false); };
  const TITLES: L3[] = [['What is growing?', 'क्या उगा रहे हैं?', 'काय पिकवत आहात?'], ['When did you sow it?', 'बुवाई कब की?', 'पेरणी कधी केली?'], ['How big, and what soil?', 'कितनी ज़मीन, कैसी मिट्टी?', 'किती जमीन, कोणती माती?'], ['Where is it?', 'खेत कहाँ है?', 'शेत कुठे आहे?']];
  const days = [[0, ['Today', 'आज', 'आज']], [7, ['A week ago', '1 हफ़्ता पहले', '1 आठवड्यापूर्वी']], [14, ['2 weeks ago', '2 हफ़्ते पहले', '2 आठवड्यांपूर्वी']], [30, ['A month ago', '1 महीना पहले', '1 महिन्यापूर्वी']], [60, ['2 months ago', '2 महीने पहले', '2 महिन्यांपूर्वी']]] as [number, L3][];
  return <Page slim title={t(TITLES[step])}>
    <div className="steps" role="img" aria-label={t(['Step {n} of 4', '4 में से चरण {n}', '4 पैकी पायरी {n}'], { n: step + 1 })}>{[0, 1, 2, 3].map((i) => <i key={i} className={i <= step ? 'on' : ''} />)}</div>
    <div className="step stack" key={step}>
      {step === 0 && <><p className="soft">{t(['Crops sown this month come first.', 'इस महीने बोई जाने वाली फसलें पहले हैं।', 'या महिन्यात पेरली जाणारी पिके आधी आहेत.'])}</p><div className="crops">{list.map((c) => <button key={c.id} aria-pressed={crop === c.id} onClick={() => { setCrop(c.id); setTimeout(() => go(1), 180); }}><Plant crop={c} growth={0.78} />{t(c.name)}</button>)}</div></>}
      {step === 1 && <><p className="soft">{t(['Roughly is fine. For transplanted crops, use the transplanting day.', 'अंदाज़ से भी चलेगा। रोपाई वाली फसल में रोपाई का दिन दें।', 'अंदाजे चालेल. लावणीच्या पिकासाठी लावणीचा दिवस द्या.'])}</p><div className="chips">{days.map(([n, l]) => <button key={n} className="chip" aria-pressed={sown === addDays(today, -n)} onClick={() => setSown(addDays(today, -n))}>{t(l)}</button>)}</div><label className="fld"><span>{t(['Or pick the date', 'या तारीख चुनें', 'किंवा तारीख निवडा'])}</span><input type="date" max={today} min={addDays(today, -420)} value={sown} onChange={(e) => setSown(e.target.value)} /></label><button className="btn full" disabled={!sown || sown > today} onClick={() => go(2)}>{t(['Next', 'आगे', 'पुढे'])}</button></>}
      {step === 2 && <><div className="grid2"><Num label={t(['Size', 'रकबा', 'क्षेत्र'])} value={size} min={0.01} onChange={setSize} /><label className="fld"><span>{t(['Unit', 'इकाई', 'एकक'])}</span><select value={unit} onChange={(e) => setUnit(e.target.value as keyof typeof LAND)}>{UNITS.map((u) => <option key={u.id} value={u.id}>{t(u.name)}</option>)}</select></label></div><div className="soils">{SOILS.map((s) => <button key={s.id} aria-pressed={soil === s.id} onClick={() => setSoil(s.id)}><i style={{ background: TONE[s.id] }} />{t(s.name)}</button>)}</div><label className="fld"><span>{t(['What do you call this field? (optional)', 'इस खेत को क्या कहते हैं? (वैकल्पिक)', 'या शेताला काय म्हणता? (ऐच्छिक)'])}</span><input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} /></label><button className="btn full" disabled={!soil} onClick={() => go(3)}>{t(['Next', 'आगे', 'पुढे'])}</button></>}
      {step === 3 && <><p className="soft">{t(['The location is only used to get your forecast.', 'जगह केवल आपका मौसम लाने के लिए है।', 'ठिकाण फक्त तुमचे हवामान आणण्यासाठी आहे.'])}</p><button className="btn full" onClick={locate} disabled={busy}><Ic n="pin" />{t(['I am at the field now', 'मैं अभी खेत पर हूँ', 'मी आत्ता शेतात आहे'])}</button><form onSubmit={search} className="fld"><span>{t(['Or search a village or town', 'या गाँव या कस्बा खोजें', 'किंवा गाव किंवा शहर शोधा'])}</span><div className="row" style={{ flexWrap: 'nowrap' }}><input className="inp" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t(['Village or town', 'गाँव या कस्बा', 'गाव किंवा शहर'])} /><button className="btn quiet" disabled={busy}>{t(['Search', 'खोजें', 'शोधा'])}</button></div></form>
        {err && <p className="note bad" role="alert">{err}</p>}{found && (found.length ? <ul className="list">{found.map((p) => <li key={`${p.lat}${p.lon}`}><span><b>{p.name}</b><br /><span className="soft">{p.region}</span></span><button className="btn quiet" onClick={() => save({ name: p.name, lat: p.lat, lon: p.lon })}>{t(['Use this', 'यही', 'हेच'])}</button></li>)}</ul> : <p>{t(['No match in India. Try the nearest town, in English letters.', 'भारत में नहीं मिला। पास का कस्बा अंग्रेज़ी अक्षरों में लिखें।', 'भारतात सापडले नाही. जवळचे शहर इंग्रजी अक्षरांत लिहा.'])}</p>)}</>}
      {step > 0 && <button className="link" style={{ justifySelf: 'start' }} onClick={() => go(step - 1)}>{t(['Back', 'पीछे', 'मागे'])}</button>}
      {step > 0 && crop && <p className="soft small">{t(cropById(crop).name)}</p>}
    </div>
  </Page>;
}
