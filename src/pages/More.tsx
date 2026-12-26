import { useT } from '../lib/i18n';
import { Ic, Page } from '../ui/bits';
import { Go, MORE } from '../ui/Shell';
export default function More() { const { t } = useT(); return <Page slim title={t(['More', 'और', 'आणखी'])}><div className="list">{MORE.map((m) => <Go key={m.to} to={m.to} style={{ gridTemplateColumns: '2.75rem 1fr' }}><span className="badge"><Ic n={m.ic} /></span><h2>{t(m.name)}</h2></Go>)}</div></Page>; }
