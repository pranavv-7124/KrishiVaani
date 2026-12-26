/** Puts words on the engine's findings, most urgent first. */
import { CROPS, cropById, duration, type Stage } from '../data/crops';
import type { Field } from '../store/store';
import * as A from './agro';
import { clock, fmtDate, say, type L3, type Lang } from './text';
import type { Weather } from './weather';

export type Icon = 'drop' | 'spray' | 'leaf' | 'alert' | 'sack' | 'weed' | 'eye' | 'sickle' | 'star';
export interface Advice { id: string; icon: Icon; level: 0 | 1 | 2; title: string; body: string; why?: string; task?: string; action?: 'watered' | 'leaf' }
export interface Plan { das: number; stage: Stage; progress: number; done: boolean; items: Advice[]; spray: A.SprayHour[]; water: A.Water; today: string }

export const SPRAY_WHY: Record<A.SprayReason, L3> = {
  wind: ['too windy, spray will drift', 'हवा तेज़, दवा उड़ेगी', 'वारा जास्त, औषध उडेल'], still: ['air is too still, fine droplets hang and drift', 'हवा रुकी है, महीन बूँदें तैरती रहेंगी', 'हवा स्थिर, बारीक थेंब तरंगत राहतात'],
  rain: ['rain', 'बारिश', 'पाऊस'], rainSoon: ['rain may wash it off', 'बारिश से दवा धुल सकती है', 'पावसाने औषध धुऊन जाईल'], hot: ['too hot, it dries before it works', 'बहुत गर्मी, असर से पहले सूखेगी', 'खूप ऊन, असर होण्याआधी वाळेल'],
  dry: ['air is very dry', 'हवा बहुत सूखी', 'हवा फार कोरडी'], dark: ['no daylight', 'अँधेरा', 'अंधार'],
};
const RISK: Record<A.RiskId, [L3, L3]> = {
  lateBlight: [['Late blight weather', 'पछेती झुलसा का मौसम', 'उशिरा येणाऱ्या करप्याचे हवामान'], ['Check the lower leaves this morning for dark wet patches. If you use a protective spray, put it on before the next wet night.', 'आज सुबह निचली पत्तियों पर गीले काले चकत्ते देखें। बचाव की दवा डालते हों तो अगली नम रात से पहले डालें।', 'आज सकाळी खालच्या पानांवर ओले काळे चट्टे तपासा. संरक्षक फवारणी करत असाल तर पुढच्या दमट रात्रीआधी करा.']],
  yellowRust: [['Yellow rust weather', 'पीला रतुआ का मौसम', 'पिवळ्या तांबेऱ्याचे हवामान'], ['Walk the field and look for yellow stripes that leave powder on your finger.', 'खेत में घूमकर पीली धारियाँ देखें जिनका चूर्ण उँगली पर लगे।', 'शेतात फिरून बोटाला भुकटी लागणारे पिवळे पट्टे शोधा.']],
  riceBlast: [['Blast weather', 'झोंका रोग का मौसम', 'करपा (ब्लास्ट) हवामान'], ['Look for eye-shaped spots. Hold back urea until it turns dry.', 'आँख जैसे धब्बे देखें। मौसम सूखने तक यूरिया रोकें।', 'डोळ्यासारखे ठिपके तपासा. हवा कोरडी होईपर्यंत युरिया थांबवा.']],
  grapeDowny: [['Downy mildew weather', 'डाउनी मिल्ड्यू का मौसम', 'केवडा रोगाचे हवामान'], ['Look under the leaves for white growth, and open up the canopy.', 'पत्तियों के नीचे सफ़ेद फफूंद देखें और बेल में हवा का रास्ता बनाएँ।', 'पानांखाली पांढरी बुरशी तपासा आणि वेलीत हवा खेळती ठेवा.']],
  powdery: [['Powdery mildew weather', 'चूर्णिल आसिता का मौसम', 'भुरी रोगाचे हवामान'], ['Look for white powder on leaves.', 'पत्तियों पर सफ़ेद चूर्ण देखें।', 'पानांवर पांढरी भुकटी तपासा.']],
  leafSpot: [['Leaf spot weather', 'पत्ती धब्बा रोग का मौसम', 'पानावरील ठिपक्यांचे हवामान'], ['Long damp nights help fungus. Check a few plants in five places.', 'लंबी नम रातें फफूंद बढ़ाती हैं। पाँच जगह कुछ पौधे जाँचें।', 'लांब दमट रात्री बुरशी वाढवतात. पाच ठिकाणी काही झाडे तपासा.']],
};
const HAZ: Record<A.Hazard['id'], [L3, L3]> = {
  heavyRain: [['Heavy rain {when}', '{when} भारी बारिश', '{when} मुसळधार पाऊस'], ['About {v} mm. Clear the drains, delay urea and irrigation, and cover harvested crop.', 'लगभग {v} मिमी। नालियाँ साफ़ करें, यूरिया और सिंचाई रोकें, कटी फसल ढकें।', 'साधारण {v} मिमी. चर मोकळे करा, युरिया व पाणी थांबवा, काढलेले पीक झाका.']],
  heat: [['Severe heat {when}', '{when} तेज़ गर्मी', '{when} तीव्र उष्णता'], ['Up to {v}°C. Water lightly in the evening and do not spray in the afternoon.', '{v}°C तक। शाम को हल्की सिंचाई करें, दोपहर में दवा न छिड़कें।', '{v}°C पर्यंत. संध्याकाळी हलके पाणी द्या, दुपारी फवारणी टाळा.']],
  frost: [['Frost risk {when}', '{when} पाले का ख़तरा', '{when} दंव पडण्याचा धोका'], ['Down to {v}°C. A light irrigation the evening before keeps the soil warmer.', '{v}°C तक। एक शाम पहले हल्की सिंचाई से मिट्टी गर्म रहती है।', '{v}°C पर्यंत. आदल्या संध्याकाळी हलके पाणी दिल्यास जमीन उबदार राहते.']],
  gale: [['Strong wind {when}', '{when} तेज़ हवा', '{when} जोरदार वारा'], ['Gusts to {v} km/h. Stake tall plants and do not irrigate just before, or they may fall over.', '{v} किमी/घंटा तक झोंके। ऊँचे पौधों को सहारा दें, ठीक पहले सिंचाई न करें वरना फसल गिर सकती है।', '{v} किमी/तास झोत. उंच झाडांना आधार द्या, लगेच आधी पाणी देऊ नका, पीक लोळू शकते.']],
};
const S = {
  waterNow: ['Water today', 'आज सिंचाई करें', 'आज पाणी द्या'], waterDays: ['Water in {n} days', '{n} दिन में सिंचाई करें', '{n} दिवसांत पाणी द्या'], waterTom: ['Water tomorrow', 'कल सिंचाई करें', 'उद्या पाणी द्या'], waterOk: ['No watering needed this week', 'इस हफ़्ते सिंचाई नहीं चाहिए', 'या आठवड्यात पाण्याची गरज नाही'], waterWait: ['Wait before watering, rain is likely', 'सिंचाई रोकें, बारिश की संभावना', 'पाणी थांबवा, पावसाची शक्यता'],
  waterBody: ['About {mm} mm, which is {l} litres for {a} acres.', 'लगभग {mm} मिमी, यानी {a} एकड़ के लिए {l} लीटर।', 'साधारण {mm} मिमी, म्हणजे {a} एकरासाठी {l} लिटर.'], waterOkBody: ['The soil is {pct}% of the way to needing water.', 'मिट्टी सिंचाई की ज़रूरत के {pct}% तक पहुँची है।', 'जमीन पाण्याच्या गरजेच्या {pct}% पर्यंत पोहोचली आहे.'],
  waterWhy: ['The crop has used {d} mm since its last soaking. It starts to suffer at {lim} mm.', 'पिछली सिंचाई के बाद फसल {d} मिमी पानी ले चुकी है। {lim} मिमी पर नुकसान शुरू होता है।', 'मागील पाण्यानंतर पिकाने {d} मिमी पाणी वापरले. {lim} मिमीला ताण सुरू होतो.'], waterGuess: ['This is an estimate. Log your last watering to make it exact.', 'यह अनुमान है। सटीक सलाह के लिए पिछली सिंचाई दर्ज करें।', 'हा अंदाज आहे. अचूकतेसाठी मागील पाणी नोंदवा.'],
  paddy: ['Paddy: let the water drop until the soil just shows, then refill to 5 cm. Keep it flooded only around flowering.', 'धान: पानी घटने दें जब तक मिट्टी दिखे, फिर 5 सेमी भरें। लगातार पानी केवल फूल के समय रखें।', 'भात: माती दिसेपर्यंत पाणी कमी होऊ द्या, मग 5 सेमी भरा. सतत पाणी फक्त फुलोऱ्यात ठेवा.'],
  sprayGood: ['Good time to spray: {a} to {b}', 'छिड़काव का सही समय: {a} से {b}', 'फवारणीसाठी योग्य वेळ: {a} ते {b}'], sprayCare: ['Spray with care: {a} to {b}', 'सावधानी से छिड़कें: {a} से {b}', 'काळजीपूर्वक फवारा: {a} ते {b}'], sprayNo: ['Do not spray today', 'आज छिड़काव न करें', 'आज फवारणी करू नका'], sprayTom: ['Too late today. Tomorrow: {a} to {b}', 'आज समय निकल गया। कल: {a} से {b}', 'आज वेळ गेली. उद्या: {a} ते {b}'],
  sprayBody: ['Only if your crop needs it. Wear a mask and gloves, and keep the wind at your back.', 'केवल ज़रूरत हो तभी। मास्क और दस्ताने पहनें, हवा पीठ की ओर रखें।', 'फक्त गरज असेल तरच. मास्क व हातमोजे घाला, वारा पाठीमागे ठेवा.'], because: ['Reason: {w}.', 'कारण: {w}।', 'कारण: {w}.'],
  riskWhy: ['{h} damp hours in a night, at {lo} to {hi}°C.', 'एक रात में {h} घंटे नमी, {lo} से {hi}°C।', 'एका रात्रीत {h} तास दमटपणा, {lo} ते {hi}°C.'],
  overdue: ['due {d}', '{d} को करना था', '{d} ला करायचे होते'], on: ['on {d}', '{d} को', '{d} ला'],
} satisfies Record<string, L3>;

export const TASK: Record<A.TaskKind, [L3, L3]> = {
  basal: [['Fertiliser at sowing', 'बुवाई के साथ खाद', 'पेरणीसोबत खत'], ['For {a} acres: {dap} kg DAP, {mop} kg MOP and {urea} kg urea, placed below and beside the seed.', '{a} एकड़ के लिए: {dap} किलो डीएपी, {mop} किलो एमओपी, {urea} किलो यूरिया, बीज के नीचे-बगल में।', '{a} एकरासाठी: {dap} किलो डीएपी, {mop} किलो एमओपी, {urea} किलो युरिया, बियाण्याच्या खाली-बाजूला.']],
  top: [['Urea top dressing', 'यूरिया की टॉप ड्रेसिंग', 'युरियाचा वरखत हप्ता'], ['{urea} kg urea for {a} acres, on moist soil in the evening, and not before heavy rain.', '{a} एकड़ के लिए {urea} किलो यूरिया, नम मिट्टी पर शाम को, भारी बारिश से पहले नहीं।', '{a} एकरासाठी {urea} किलो युरिया, ओलसर जमिनीवर संध्याकाळी, मुसळधार पावसाआधी नको.']],
  weed1: [['First weeding', 'पहली निराई', 'पहिली खुरपणी'], ['Weeds cost the most yield now. Hand weed or hoe between the rows.', 'अभी खरपतवार सबसे ज़्यादा नुकसान करता है। कतारों के बीच निराई करें।', 'आत्ता तण सर्वाधिक नुकसान करते. ओळींमध्ये खुरपणी किंवा कोळपणी करा.']],
  weed2: [['Second weeding', 'दूसरी निराई', 'दुसरी खुरपणी'], ['Clear weeds once more before the crop closes over the rows.', 'कतारें ढकने से पहले एक बार और निराई करें।', 'पीक ओळी झाकण्याआधी आणखी एकदा तण काढा.']],
  critical: [['Do not let it go dry: {what}', 'सूखने न दें: {what}', 'पाण्याचा ताण देऊ नका: {what}'], ['Missing water in this week costs more yield than at any other time.', 'इस हफ़्ते पानी की कमी सबसे ज़्यादा उपज घटाती है।', 'या आठवड्यात पाण्याची कमतरता उत्पादन सर्वाधिक घटवते.']],
  scout: [['Weekly pest walk', 'हर हफ़्ते कीट जाँच', 'दर आठवड्याला कीड पाहणी'], ['From now until harvest, check 10 plants in 5 places every week.', 'अब से कटाई तक हर हफ़्ते 5 जगह 10-10 पौधे देखें।', 'आतापासून काढणीपर्यंत दर आठवड्याला 5 ठिकाणी 10 झाडे तपासा.']],
  harvest: [['Harvest', 'कटाई', 'काढणी'], ['Harvest on a dry morning. Sort and dry before you sell; clean, dry produce earns more.', 'सूखी सुबह में कटाई करें। बेचने से पहले छाँटें और सुखाएँ; साफ़, सूखी उपज का दाम ज़्यादा।', 'कोरड्या सकाळी काढणी करा. विकण्याआधी प्रतवारी व वाळवणी करा; स्वच्छ, कोरड्या मालाला जास्त भाव.']],
};

export function taskText(f: Field, t: A.Task, l: Lang): { title: string; body: string } {
  const c = cropById(f.crop), ha = f.acres * A.HA_PER_ACRE, npk = A.npkFor(c, f.soilTest), full = A.fertiliser(0, npk[1] * ha, npk[2] * ha).kg;
  const n = npk[0] * ha * (t.n ?? 0);
  const urea = t.kind === 'basal' ? Math.max(0, (n - full.dap * 0.18) / 0.46) : n / 0.46;
  const v = { a: f.acres, dap: Math.round(full.dap), mop: Math.round(full.mop), urea: Math.round(urea), what: t.kind === 'critical' ? say(c.critical[t.index!].what, l) : '' };
  return { title: say(TASK[t.kind][0], l, v), body: say(TASK[t.kind][1], l, v) };
}
const TASK_ICON: Record<A.TaskKind, Icon> = { basal: 'sack', top: 'sack', weed1: 'weed', weed2: 'weed', critical: 'drop', scout: 'eye', harvest: 'sickle' };

export function buildPlan(f: Field, w: Weather, l: Lang, now = new Date()): Plan {
  const c = cropById(f.crop), today = A.isoDay(now), hour = `${today}T${String(now.getHours()).padStart(2, '0')}:00`;
  const das = Math.max(0, A.daysBetween(f.sown, today)), st = A.stageAt(c, das), items: Advice[] = [];
  const spray = A.sprayDay(w, today), water = A.waterBalance(w, c, f.soil, f.sown, f.watered, today);

  for (const h of A.hazards(w, today)) items.push({ id: h.id, icon: 'alert', level: 2, title: say(HAZ[h.id][0], l, { when: h.day === today ? say(['today', 'आज', 'आज'], l) : say(['on {d}', '{d} को', '{d}ी'], l, { d: fmtDate(h.day, l, { weekday: 'long' }) }) }), body: say(HAZ[h.id][1], l, { v: Math.round(h.value) }) });

  if (!st.done) {
    const nf = (x: number) => Math.round(x).toLocaleString('en-IN');
    const urgent = water.due !== null && water.due <= 1;
    const title = water.waitForRain ? say(S.waterWait, l) : water.due === null ? say(S.waterOk, l) : water.due === 0 ? say(S.waterNow, l) : water.due === 1 ? say(S.waterTom, l) : say(S.waterDays, l, { n: water.due });
    const body = f.crop === 'rice' ? say(S.paddy, l) : water.due === null ? say(S.waterOkBody, l, { pct: Math.min(99, Math.round((water.deficit / water.limit) * 100)) }) : say(S.waterBody, l, { mm: Math.round(water.give), l: nf(water.give * A.ACRE_LITRES_PER_MM * f.acres), a: f.acres });
    items.push({ id: 'water', icon: 'drop', level: water.waitForRain ? 1 : urgent ? 2 : water.due === null ? 0 : 1, title, body, why: `${say(S.waterWhy, l, { d: Math.round(water.deficit), lim: Math.round(water.limit) })}${water.known ? '' : ` ${say(S.waterGuess, l)}`}`, action: 'watered' });
  }
  for (const r of A.diseaseRisks(w, c, st.stage, today)) items.push({ id: r.id, icon: 'leaf', level: r.level, title: say(RISK[r.id][0], l), body: say(RISK[r.id][1], l), why: say(S.riskWhy, l, { h: r.hours, lo: Math.round(r.tmin), hi: Math.round(r.tmax) }), action: 'leaf' });

  const tasks = A.calendar(c, f.sown).filter((t) => !f.done.includes(t.id) && t.day >= das - 10 && t.day <= das + 6 && !(das - t.day > 4 && t.kind === 'critical'));
  for (const t of tasks) {
    const x = taskText(f, t, l), late = t.date < today;
    items.push({ id: t.id, icon: TASK_ICON[t.kind], level: late || t.date === today ? 2 : 1, title: x.title, body: x.body, why: say(late ? S.overdue : S.on, l, { d: fmtDate(t.date, l) }), task: t.id });
  }

  const win = A.bestWindow(spray, hour), tom = A.bestWindow(A.sprayDay(w, A.addDays(today, 1)));
  if (win) items.push({ id: 'spray', icon: 'spray', level: 0, title: say(win.rating === 'good' ? S.sprayGood : S.sprayCare, l, { a: clock(win.start, l), b: clock(win.end, l) }), body: say(S.sprayBody, l), why: win.why ? say(S.because, l, { w: say(SPRAY_WHY[win.why], l) }) : undefined });
  else {
    const day = spray.filter((h) => h.why !== 'dark'), left = day.filter((h) => h.t >= hour), why = left.find((h) => h.rating === 'no')?.why;
    items.push({ id: 'spray', icon: 'spray', level: 0, title: left.length < 2 && tom ? say(S.sprayTom, l, { a: clock(tom.start, l), b: clock(tom.end, l) }) : say(S.sprayNo, l), body: say(S.sprayBody, l), why: left.length >= 2 && why ? say(S.because, l, { w: say(SPRAY_WHY[why], l) }) : undefined });
  }
  items.sort((a, b) => b.level - a.level);
  return { das, stage: st.stage, progress: st.progress, done: st.done, items, spray, water, today };
}

/** What the season still allows: crops whose sowing window includes this month. */
export const sowNow = (month: number) => CROPS.filter((c) => c.sow.some((s) => (s.from <= s.to ? month >= s.from && month <= s.to : month >= s.from || month <= s.to)));
export { duration };
