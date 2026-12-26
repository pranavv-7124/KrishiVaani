import { useParams } from 'react-router';
import { cropById, duration } from '../data/crops';
import { mspOf } from '../data/msp';
import { taskText } from '../lib/advice';
import { addDays, calendar, isoDay } from '../lib/agro';
import { fmtDate, rs, useT, type L3 } from '../lib/i18n';
import { useStore } from '../store/store';
import { Page } from '../ui/bits';
import { Go } from '../ui/Shell';
import { COST } from './costs';

export default function Report() {
  const { id } = useParams(), { t, lang } = useT(), s = useStore(), f = s.fields.find((x) => x.id === id);
  if (!f) return <Page slim title={t(['This field is not here', 'यह खेत नहीं मिला', 'हे शेत सापडले नाही'])}><Go to="/fields" className="btn">{t(['See your fields', 'अपने खेत देखें', 'तुमची शेते पाहा'])}</Go></Page>;
  const c = cropById(f.crop), mine = s.ledger.filter((e) => e.field === f.id), cost = mine.filter((e) => e.kind === 'cost'), sale = mine.filter((e) => e.kind === 'sale'), sum = (x: typeof mine) => x.reduce((a, e) => a + e.amount, 0), spent = sum(cost), earned = sum(sale), qty = sale.reduce((a, e) => a + (e.qty ?? 0), 0), by = Object.entries(Object.groupBy(cost, (e) => e.what)).map(([k, v]) => [k, sum(v!)] as const).sort((a, b) => b[1] - a[1]), msp = mspOf(c.msp), top = by[0];
  const long = { day: 'numeric', month: 'long', year: 'numeric' } as const, tasks = calendar(c, f.sown), row = (l: L3, v: string) => <tr key={l[0]}><td>{t(l)}</td><td className="r num">{v}</td></tr>;
  return <Page slim title={t(['Season report', 'मौसम की रिपोर्ट', 'हंगामाचा अहवाल'])} lead={`${f.name}, ${t(c.name)}, ${f.acres} ${t(['acres', 'एकड़', 'एकर'])}, ${f.place.name}. ${fmtDate(f.sown, lang, long)} – ${fmtDate(addDays(f.sown, duration(c)), lang, long)}`}>
    <div className="stack lg"><section><div className="grid2"><div><span className="soft">{t(['Spent', 'ख़र्च', 'खर्च'])}</span><div className="big">{rs(spent)}</div></div><div><span className="soft">{t(['Earned', 'कमाई', 'कमाई'])}</span><div className="big">{rs(earned)}</div></div><div><span className="soft">{earned >= spent ? t(['Profit', 'मुनाफ़ा', 'नफा']) : t(['Still to recover', 'अभी निकालना है', 'अजून वसूल करायचे'])}</span><div className="big">{rs(Math.abs(earned - spent))}</div></div></div></section>
      {mine.length > 0 ? <section><h2>{t(['Where the money went', 'पैसा कहाँ गया', 'पैसा कुठे गेला'])}</h2><ul className="guess" style={{ marginTop: '1rem' }}>{by.map(([k, v]) => <li key={k}><span>{t(COST[k] ?? COST.other)}</span><b>{rs(v)}</b><span className="m"><i style={{ width: `${(v / top[1]) * 100}%` }} /></span></li>)}</ul></section> : <p className="note">{t(['No costs or sales written yet. Add them in the cost book on the field page.', 'अभी कोई ख़र्च या बिक्री नहीं लिखी। खेत के पेज पर ख़र्च की किताब में जोड़ें।', 'अजून खर्च किंवा विक्री लिहिलेली नाही. शेताच्या पानावरील खर्चाच्या वहीत जोडा.'])}</p>}
      <section><h2>{t(['The numbers that matter', 'काम के आँकड़े', 'महत्त्वाचे आकडे'])}</h2><table><tbody>{row(['Cost per acre', 'प्रति एकड़ लागत', 'प्रति एकर खर्च'], rs(spent / f.acres))}{qty > 0 && row(['Yield per acre', 'प्रति एकड़ उपज', 'प्रति एकर उत्पादन'], `${(qty / f.acres).toFixed(1)} ${t(['quintals', 'क्विंटल', 'क्विंटल'])}`)}{qty > 0 && row(['Average price', 'औसत भाव', 'सरासरी भाव'], rs(earned / qty))}{qty > 0 && row(['Cost per quintal', 'प्रति क्विंटल लागत', 'प्रति क्विंटल खर्च'], rs(spent / qty))}{msp && row(['Support price', 'समर्थन मूल्य', 'हमीभाव'], rs(msp.price))}</tbody></table></section>
      <section><h2>{t(['Work done', 'किया गया काम', 'केलेली कामे'])}</h2><table><tbody>{tasks.map((k) => <tr key={k.id}><td>{taskText(f, k, lang).title}</td><td className="r">{f.done.includes(k.id) ? t(['Done', 'हो गया', 'झाले']) : k.date > isoDay(new Date()) ? fmtDate(k.date, lang) : t(['Not marked', 'दर्ज नहीं', 'नोंद नाही'])}</td></tr>)}</tbody></table></section>
      <div className="row no-print"><button className="btn" onClick={() => print()}>{t(['Print or save as PDF', 'छापें या पीडीएफ रखें', 'छापा किंवा पीडीएफ ठेवा'])}</button><Go to={`/fields/${f.id}`} className="btn quiet">{t(['Back to the field', 'खेत पर वापस', 'शेताकडे परत'])}</Go></div></div>
  </Page>;
}
