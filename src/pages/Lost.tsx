import { useT } from '../lib/i18n';
import { Page } from '../ui/bits';
import { Go } from '../ui/Shell';
export default function Lost() { const { t } = useT(); return <Page slim title={t(['There is no page here', 'यहाँ कोई पेज नहीं है', 'इथे पान नाही'])}><Go to="/" className="btn">{t(['Go to today', 'आज पर जाएँ', 'आजवर जा'])}</Go></Page>; }
