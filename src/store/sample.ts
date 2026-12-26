import { addDays, isoDay } from '../lib/agro';
import { say, type L3 } from '../lib/text';
import { useStore } from './store';
/** A pretend farm for looking around. Marked as a sample wherever it shows. */
export function loadSample() {
  const d = isoDay(new Date()), s = useStore.getState(), t = (x: L3) => say(x, s.lang), place = { name: t(['Nashik', 'नासिक', 'नाशिक']), lat: 19.997, lon: 73.79 };
  const a = s.addField({ name: t(['Riverside', 'नदी वाला', 'नदीकाठ']), crop: 'wheat', sown: addDays(d, -44), acres: 2.5, soil: 'black', place, watered: addDays(d, -13), sample: true });
  const b = s.addField({ name: t(['Well plot', 'कुएँ वाला', 'विहिरीजवळ']), crop: 'tomato', sown: addDays(d, -58), acres: 1, soil: 'red', place, watered: addDays(d, -3), sample: true });
  s.editField(a, { done: ['basal', 'weed1', 'crit0', 'top0'] }); s.editField(b, { done: ['basal', 'weed1', 'weed2', 'top0', 'top1', 'crit0'] });
  useStore.setState((x) => ({ current: a, ledger: [...x.ledger,
    { id: 's1', field: a, date: addDays(d, -44), kind: 'cost', what: 'seed', amount: 5200 }, { id: 's2', field: a, date: addDays(d, -44), kind: 'cost', what: 'fertiliser', amount: 6100 },
    { id: 's3', field: a, date: addDays(d, -40), kind: 'cost', what: 'machine', amount: 7500 }, { id: 's4', field: a, date: addDays(d, -23), kind: 'cost', what: 'labour', amount: 4200 },
    { id: 's5', field: b, date: addDays(d, -58), kind: 'cost', what: 'seed', amount: 9800 }, { id: 's6', field: b, date: addDays(d, -30), kind: 'cost', what: 'labour', amount: 12600 }] }));
}
export const clearSample = () => useStore.getState().fields.filter((f) => f.sample).forEach((f) => useStore.getState().removeField(f.id));
