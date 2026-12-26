import { useT } from '../lib/i18n';
import { Art } from '../ui/art';
import { Page } from '../ui/bits';
import { Go, MORE } from '../ui/Shell';
export default function More() { const { t } = useT(); return <Page slim title={t(['More', 'और', 'आणखी'])}><div className="list icons">{MORE.map((m) => <Go key={m.to} to={m.to} style={{ gridTemplateColumns: '3.25rem 1fr' }}><Art n={m.ic} className="lg" /><h2>{t(m.name)}</h2></Go>)}</div></Page>; }
