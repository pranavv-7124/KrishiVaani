import { useEffect, useState } from 'react';
import { CROPS } from '../data/crops';
import { diseaseById } from '../data/diseases';
import { cloudOn, km, nearby, useUser, type Spot } from '../lib/cloud';
import { fmtDate, useT } from '../lib/i18n';
import { useField } from '../store/store';
import { Page } from '../ui/bits';
import { Go } from '../ui/Shell';

export default function Nearby() {
  const { t, lang } = useT(), user = useUser(), f = useField(), [list, setList] = useState<Spot[] | null | 'failed'>(null), at = f?.place;
  useEffect(() => { if (!user || !at) return; let live = true; nearby(at.lat, at.lon).then((x) => live && setList(x)).catch(() => live && setList('failed')); return () => { live = false; }; }, [user, at?.lat, at?.lon]); // eslint-disable-line react-hooks/exhaustive-deps
  const title = t(['Disease near you', 'आसपास के रोग', 'जवळचे रोग']), lead = t(['What other farmers’ leaf checks found in the last 14 days. Places are rounded to about 5 km and no names are kept with them.', 'पिछले 14 दिनों में दूसरे किसानों की पत्ती जाँच में क्या मिला। जगह लगभग 5 किमी तक गोल की जाती है और नाम नहीं दिखता।', 'गेल्या 14 दिवसांत इतर शेतकऱ्यांच्या पान तपासणीत काय आढळले. ठिकाण साधारण 5 किमीपर्यंत गोल केले जाते आणि नाव दिसत नाही.']);
  if (!cloudOn || user === null) return <Page slim title={title} lead={lead}>{cloudOn ? <Go to="/login" className="btn">{t(['Sign in to see it', 'देखने के लिए लॉगिन करें', 'पाहण्यासाठी लॉगिन करा'])}</Go> : <p>{t(['This part is not switched on yet.', 'यह हिस्सा अभी चालू नहीं है।', 'हा भाग अजून सुरू नाही.'])}</p>}</Page>;
  if (!at) return <Page slim title={title} lead={lead}><Go to="/fields/new" className="btn">{t(['Add my field', 'मेरा खेत जोड़ें', 'माझे शेत जोडा'])}</Go></Page>;
  const spots = Array.isArray(list) ? list.filter((s) => diseaseById(s.disease)).map((s) => ({ ...s, d: km(at, s) })).sort((a, b) => Number(b.crop === f.crop) - Number(a.crop === f.crop) || a.d - b.d) : [], R = 100;
  return <Page title={title} lead={lead}>{list === null ? <p className="wait"><i /><i /><i /></p> : list === 'failed' ? <p className="note bad">{t(['Could not load. Check the connection.', 'नहीं खुला। इंटरनेट देखें।', 'उघडले नाही. इंटरनेट तपासा.'])}</p> : !spots.length ? <p className="note">{t(['No sightings within 100 km. Checking your own leaves and sharing the result helps your neighbours.', '100 किमी के भीतर कोई सूचना नहीं। अपनी पत्ती जाँचकर साझा करने से पड़ोसियों को मदद मिलती है।', '100 किमीच्या आत नोंद नाही. तुमची पाने तपासून निकाल शेअर केल्यास शेजाऱ्यांना मदत होते.'])}</p> : <div className="two">
    <svg className="radar" viewBox="-110 -110 220 220" role="img" aria-label={title}>{[25, 50, 100].map((r) => <g key={r}><circle r={r} fill="none" stroke="var(--line)" /><text x={3} y={-r + 9} fontSize="8" fill="var(--soft)">{r} km</text></g>)}<circle r={3.5} fill="var(--ink)" />{spots.filter((s) => s.d <= R).map((s, i) => <circle key={i} cx={(s.lon - at.lon) * 111 * Math.cos((at.lat * Math.PI) / 180)} cy={-(s.lat - at.lat) * 111} r={3 + Math.min(9, Math.sqrt(s.farmers) * 2.4)} fill={s.crop === f.crop ? 'var(--chilli)' : 'var(--turmeric)'} fillOpacity={0.75} />)}</svg>
    <ul className="list">{spots.slice(0, 30).map((s, i) => <li key={i}><span><h3>{t(diseaseById(s.disease)!.name)}</h3><span className="soft">{t(CROPS.find((c) => c.id === s.crop)?.name ?? ['Apple', 'सेब', 'सफरचंद'])}, {fmtDate(s.latest, lang)}</span></span><span style={{ textAlign: 'right' }}><b className="num">{Math.max(5, Math.round(s.d))} km</b><br /><span className="soft small">{t(['Farmers: {n}', 'किसान: {n}', 'शेतकरी: {n}'], { n: s.farmers })}</span></span></li>)}</ul></div>}</Page>;
}
