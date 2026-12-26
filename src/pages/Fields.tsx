import { cropById, duration, STAGE_NAME } from '../data/crops';
import { addDays, daysBetween, isoDay, stageAt } from '../lib/agro';
import { fmtDate, rs, useT } from '../lib/i18n';
import { useStore } from '../store/store';
import { Page, Plant } from '../ui/bits';
import { Go } from '../ui/Shell';

export default function Fields() {
  const { t, lang } = useT(), { fields, ledger } = useStore(), today = isoDay(new Date());
  return <Page title={t(['Your fields', 'आपके खेत', 'तुमची शेते'])}>
    {!fields.length && <p className="note" style={{ marginBottom: '1.5rem' }}>{t(['No fields yet. Add one to get a season calendar, daily advice and a cost book.', 'अभी कोई खेत नहीं। एक जोड़ें और मौसम-भर का कैलेंडर, रोज़ की सलाह और ख़र्च की किताब पाएँ।', 'अजून शेत नाही. एक जोडा आणि हंगामाचे वेळापत्रक, रोजचा सल्ला व खर्चाची वही मिळवा.'])}</p>}
    <div className="list">{fields.map((f) => {
      const c = cropById(f.crop), das = Math.max(0, daysBetween(f.sown, today)), s = stageAt(c, das), cost = ledger.filter((e) => e.field === f.id && e.kind === 'cost').reduce((a, e) => a + e.amount, 0);
      return <Go key={f.id} to={`/fields/${f.id}`} style={{ gridTemplateColumns: '4.5rem 1fr auto' }}><span style={{ height: 96, display: 'grid', placeItems: 'end center' }}><span style={{ width: 60, height: 96, display: 'block' }}><PlantBox id={f.crop} g={s.progress} /></span></span>
        <span><h2>{f.name}</h2><span>{t(c.name)}, {f.acres} {t(['acres', 'एकड़', 'एकर'])}</span><br /><span className="soft">{s.done ? t(['Ready to harvest', 'कटाई के लिए तैयार', 'काढणीस तयार']) : `${t(STAGE_NAME[s.stage])}, ${t(['harvest near {d}', 'कटाई {d} के आसपास', 'काढणी {d} च्या सुमारास'], { d: fmtDate(addDays(f.sown, duration(c)), lang) })}`}</span></span>
        <span style={{ textAlign: 'right' }}>{cost > 0 && <><b className="num">{rs(cost)}</b><br /><span className="soft small">{t(['spent', 'ख़र्च', 'खर्च'])}</span></>}</span></Go>;
    })}</div><div style={{ marginTop: '1.5rem' }}><Go to="/fields/new" className="btn">{t(['Add a field', 'खेत जोड़ें', 'शेत जोडा'])}</Go></div>
  </Page>;
}
const PlantBox = ({ id, g }: { id: Parameters<typeof cropById>[0]; g: number }) => <span className="plantbox"><Plant crop={cropById(id)} growth={Math.max(0.05, g)} /></span>;
