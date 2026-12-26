/**
 * Vaani without the internet: matches a question to what the app already knows and answers from it.
 * It never guesses. When nothing matches it says so and gives the Kisan Call Centre number.
 */
import { CROPS, cropById, duration, type Crop } from '../data/crops';
import { ACT, DISEASES, findBySymptoms, type Sym } from '../data/diseases';
import { MSP_SOURCE, mspOf } from '../data/msp';
import { SCHEMES } from '../data/schemes';
import type { Field } from '../store/store';
import { sowNow, taskText, type Plan } from './advice';
import { HA_PER_ACRE, addDays, calendar, fertiliser, isoDay, npkFor } from './agro';
import { fmtDate, rs, say, type L3, type Lang } from './text';
import type { Weather } from './weather';

type Intent = 'spray' | 'water' | 'price' | 'scheme' | 'fert' | 'sow' | 'harvest' | 'weather' | 'disease' | 'hello';
// Word starts, in English, Hindi, Marathi and the way people type them in Roman letters.
const WORDS: Record<Intent, string[]> = {
  spray: ['છંટકાવ', 'છાંટ', 'ਸਪਰੇ', 'ਛਿੜਕ', 'పిచికార', 'స్ప్రే', 'మందు కొట్ట', 'spray', 'chhid', 'chid', 'fawar', 'favar', 'phawar', 'छिड़क', 'छिड़क', 'स्प्रे', 'फवार'],
  water: ['પાણી', 'સિંચાઈ', 'પિયત', 'ਪਾਣੀ', 'ਸਿੰਚਾਈ', 'నీరు', 'నీళ్ల', 'తడి', 'water', 'irrigat', 'sinch', 'pani', 'paani', 'सिंचाई', 'सिंचन', 'पानी', 'पाणी', 'ओलीत'],
  price: ['ભાવ', 'બજાર', 'મંડી', 'ટેકા', 'ਭਾਅ', 'ਮੰਡੀ', 'ਰੇਟ', 'ਵੇਚ', 'ధర', 'మార్కెట', 'అమ్మ', 'మద్దతు', 'price', 'msp', 'mandi', 'rate', 'bhav', 'bhaav', 'daam', 'sell', 'market', 'bazar', 'भाव', 'दाम', 'मंडी', 'बेच', 'विक', 'बाजार', 'हमीभाव', 'समर्थन', 'एमएसपी'],
  scheme: ['યોજના', 'વીમો', 'વીમા', 'લોન', 'સબસિડી', 'હપ્ત', 'ਯੋਜਨਾ', 'ਸਕੀਮ', 'ਬੀਮਾ', 'ਕਰਜ਼', 'ਸਬਸਿਡੀ', 'ਕਿਸ਼ਤ', 'పథక', 'బీమా', 'రుణ', 'సబ్సిడీ', 'విడత', 'scheme', 'yojana', 'yojna', 'subsid', 'loan', 'insur', 'bima', 'vima', 'karz', 'karj', 'kisan credit', 'kcc', 'pm-kisan', 'pmkisan', 'pm kisan', 'pension', 'योजना', 'सब्सिडी', 'अनुदान', 'बीमा', 'विमा', 'कर्ज', 'ऋण', 'लोन', 'पेंशन', 'पेन्शन', 'किस्त', 'हप्ता'],
  fert: ['ખાતર', 'યુરિયા', 'ડીએપી', 'ਖਾਦ', 'ਯੂਰੀਆ', 'ਡੀਏਪੀ', 'ఎరువు', 'యూరియా', 'డీఏపీ', 'fertili', 'urea', 'dap', 'npk', 'potash', 'khad', 'khaad', 'khat', 'यूरिया', 'युरिया', 'खाद', 'खत', 'डीएपी', 'उर्वरक'],
  sow: ['વાવ', 'કયો પાક', 'ਬਿਜਾਈ', 'ਬੀਜ', 'ਕਿਹੜੀ ਫ਼ਸਲ', 'విత్త', 'ఏ పంట', 'sow', 'plant now', 'which crop', 'what to grow', 'what should i grow', 'buwai', 'bovai', 'perni', 'बुवाई', 'बुआई', 'बोना', 'बोऊँ', 'बोएं', 'पेरणी', 'लागवड', 'कौन सी फसल', 'कोणते पीक'],
  harvest: ['કાપણી', 'લણણી', 'ਵਾਢੀ', 'ਕਟਾਈ', 'కోత', 'harvest', 'katai', 'kadhni', 'कटाई', 'काढणी', 'कापणी'],
  weather: ['હવામાન', 'વરસાદ', 'ਮੌਸਮ', 'ਮੀਂਹ', 'వాతావరణ', 'వర్ష', 'వాన', 'weather', 'rain', 'forecast', 'mausam', 'barish', 'baarish', 'paus', 'havaman', 'मौसम', 'बारिश', 'वर्षा', 'पाऊस', 'हवामान', 'temperature', 'तापमान'],
  disease: ['રોગ', 'જીવાત', 'ઈયળ', 'પીળ', 'ટપક', 'પાન', 'ਰੋਗ', 'ਬਿਮਾਰੀ', 'ਕੀੜ', 'ਸੁੰਡੀ', 'ਪੀਲ', 'ਧੱਬ', 'ਪੱਤ', 'తెగులు', 'పురుగు', 'మచ్చ', 'పసుపు', 'ఆకు', 'disease', 'spot', 'yellow', 'curl', 'wilt', 'rust', 'blight', 'insect', 'pest', 'worm', 'bimari', 'rog', 'keet', 'keed', 'kida', 'peela', 'peele', 'pivl', 'रोग', 'बीमारी', 'कीट', 'कीड', 'किडा', 'धब्ब', 'ठिपक', 'पील', 'पिवळ', 'मुरझा', 'सुक', 'इल्ली', 'अळी', 'करपा', 'झुलसा', 'रतुआ', 'तांबेरा', 'hole', 'leaf', 'leaves', 'पत्त', 'पाने', 'पानां', 'पानाव'],
  hello: ['નમસ્તે', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'ਨਮਸਤੇ', 'నమస్కార', 'నమస్తే', 'hello', 'namaste', 'namaskar', 'नमस्ते', 'नमस्कार', 'राम राम', 'who are you', 'what can you'],
};
const SYM_WORDS: Record<Sym, string[]> = {
  spots: ['ટપક', 'ડાઘ', 'ਧੱਬ', 'మచ్చ', 'spot', 'धब्ब', 'ठिपक', 'dhabb', 'thipk'], rings: ['ring', 'छल्ल', 'वर्तुळ'], yellow: ['પીળ', 'ਪੀਲ', 'పసుపు', 'yellow', 'पील', 'पिवळ', 'peel', 'pivl'], powder: ['powder', 'सफ़ेद चूर्ण', 'सफेद', 'भुकटी', 'भुरी', 'white'],
  rustdust: ['rust', 'orange', 'रतुआ', 'तांबेरा', 'नारंगी', 'नारिंगी'], curl: ['વળ', 'કોકડ', 'ਮੁੜ', 'ముడత', 'curl', 'मुड़', 'मुड़', 'मरोड़', 'गुंडाळ', 'वळत', 'चुरडा'], wilt: ['સુકાર', 'ਮੁਰਝਾ', 'ఎండు', 'వాడి', 'wilt', 'droop', 'मुरझा', 'सुकत', 'सुकते', 'उकठा', 'मर रोग'],
  holes: ['કાણ', 'ઈયળ', 'ਮੋਰੀ', 'ਸੁੰਡੀ', 'రంధ్ర', 'పురుగు', 'hole', 'worm', 'caterpillar', 'छेद', 'इल्ली', 'सुंडी', 'छिद्र', 'अळी', 'borer'], mould: ['mould', 'mold', 'फफूंद', 'बुरशी'], streak: ['stripe', 'streak', 'धारी', 'पट्ट'], web: ['web', 'mite', 'जाल', 'मकड़ी', 'जाळी', 'कोळी'],
  rot: ['સડ', 'ਗਲ', 'కుళ్ల', 'rot', 'सड़', 'सड़', 'कुज'], mosaic: ['mosaic', 'patch', 'चकत्त', 'मोज़ेक', 'मोझॅक'], dryedge: ['dry', 'tip', 'सूख', 'वाळ', 'नोक'],
};
const has = (q: string, list: readonly string[]) => list.some((w) => (/^[a-z]/.test(w) ? new RegExp(`(^|[^a-z])${w.replace(/[-]/g, '\\-')}`).test(q) : q.includes(w)));
const hits = (q: string, list: string[]) => list.filter((w) => has(q, [w])).length;

export function findCrop(q: string): Crop | undefined {
  const s = q.toLowerCase();
  // Whole words for Roman letters: "rai" is mustard but "rain" is not. Other scripts add endings, so match the start of a word.
  const word = (w: string) => (/^[a-z]/.test(w) ? new RegExp(`(^|[^a-z])${w}(s|es)?([^a-z]|$)`).test(s) : ` ${s}`.includes(` ${w}`));
  let best: Crop | undefined, n = 0;
  for (const c of CROPS) for (const w of [c.name[1], c.name[2], ...c.aka, c.name[0].toLowerCase().split(' ')[0]]) if (w.length > n && word(w)) { best = c; n = w.length; }
  return best;
}
export function intentOf(question: string): Intent | null {
  const q = question.toLowerCase();
  // Order breaks ties: a "spray" question that mentions rain is about spraying.
  const order: Intent[] = ['spray', 'fert', 'scheme', 'price', 'sow', 'harvest', 'disease', 'water', 'weather', 'hello'];
  let best: Intent | null = null, n = 0;
  for (const i of order) { const h = hits(q, WORDS[i]); if (h > n) { best = i; n = h; } }
  return best;
}

const T = {
  none: ['I could not find this in my handbook, and I will not guess. The Kisan Call Centre answers free on 1800-180-1551.', 'यह मेरी पुस्तिका में नहीं मिला और मैं अंदाज़ा नहीं लगाऊँगी। किसान कॉल सेंटर 1800-180-1551 पर मुफ़्त जवाब देता है।', 'हे माझ्या पुस्तिकेत सापडले नाही आणि मी अंदाज सांगणार नाही. किसान कॉल सेंटर 1800-180-1551 वर मोफत उत्तर मिळेल.'],
  needField: ['Add your field first. Then I can answer this from your crop, soil and weather.', 'पहले अपना खेत जोड़ें। फिर मैं आपकी फसल, मिट्टी और मौसम देखकर बताऊँगी।', 'आधी तुमचे शेत जोडा. मग मी तुमचे पीक, माती आणि हवामान पाहून सांगेन.'],
  msp: ['The support price for {c} is ₹{p} a quintal for {y}. Mandi prices can be higher or lower, so compare what you take home from two or three markets.', '{c} का समर्थन मूल्य {y} के लिए ₹{p} प्रति क्विंटल है। मंडी भाव ऊपर-नीचे हो सकता है, इसलिए दो-तीन मंडियों की हाथ में आने वाली रकम मिलाएँ।', '{c} चा हमीभाव {y} साठी ₹{p} प्रति क्विंटल आहे. बाजारभाव कमी-जास्त असू शकतो, म्हणून दोन-तीन बाजारांत हातात येणारी रक्कम तुलना करा.'],
  noMsp: ['{c} has no support price. Compare what you take home from two or three markets before you load the vehicle.', '{c} का समर्थन मूल्य नहीं होता। गाड़ी भरने से पहले दो-तीन मंडियों की हाथ में आने वाली रकम मिलाएँ।', '{c} ला हमीभाव नाही. गाडी भरण्याआधी दोन-तीन बाजारांत हातात येणारी रक्कम तुलना करा.'],
  fert: ['For {a} acres of {c}, a general irrigated dose over the whole season is {dap} kg DAP, {mop} kg MOP and {urea} kg urea. Split the urea; never give it all at once. A soil health card will give you a better number.', '{a} एकड़ {c} के लिए पूरे मौसम की सामान्य सिंचित मात्रा: {dap} किलो डीएपी, {mop} किलो एमओपी, {urea} किलो यूरिया। यूरिया बाँटकर दें, एक साथ नहीं। मृदा स्वास्थ्य कार्ड से सही मात्रा मिलेगी।', '{a} एकर {c} साठी संपूर्ण हंगामाची सर्वसाधारण बागायती मात्रा: {dap} किलो डीएपी, {mop} किलो एमओपी, {urea} किलो युरिया. युरिया हप्त्यांत द्या, एकदम नको. मृदा आरोग्य पत्रिकेतून अचूक मात्रा मिळेल.'],
  next: ['Next: {t}, {d}.', 'अगला: {t}, {d}।', 'पुढचे: {t}, {d}.'],
  sow: ['Crops that suit sowing this month: {l}. Choose by your water and what sells near you.', 'इस महीने बोने लायक फसलें: {l}। अपने पानी और पास के बाज़ार के हिसाब से चुनें।', 'या महिन्यात पेरणीयोग्य पिके: {l}. तुमचे पाणी आणि जवळचा बाजार पाहून निवडा.'],
  harvest: ['Your {c} should be ready around {d}, {n} days after sowing. Weather can shift this by a week or more.', 'आपकी {c} की फसल {d} के आसपास तैयार होगी, बुवाई के {n} दिन बाद। मौसम से एक हफ़्ता या ज़्यादा फ़र्क़ पड़ सकता है।', 'तुमचे {c} पीक {d} च्या सुमारास तयार होईल, पेरणीनंतर {n} दिवसांनी. हवामानामुळे आठवडाभर किंवा जास्त फरक पडू शकतो.'],
  wx: ['Next three days at {p}: {l}.', '{p} में अगले तीन दिन: {l}।', '{p} येथे पुढील तीन दिवस: {l}.'], day: ['{d} {lo} to {hi}°C, {r}', '{d} {lo} से {hi}°C, {r}', '{d} {lo} ते {hi}°C, {r}'], rain: ['{mm} mm rain likely', '{mm} मिमी बारिश संभव', '{mm} मिमी पाऊस शक्य'], dry: ['dry', 'सूखा', 'कोरडे'],
  dis: ['This could be {n}. {s}', 'यह {n} हो सकता है। {s}', 'हे {n} असू शकते. {s}'], photo: ['A photo of one leaf in Leaf doctor will tell you more surely.', 'पत्ती डॉक्टर में एक पत्ती की फ़ोटो से ज़्यादा पक्का पता चलेगा।', 'पान डॉक्टरमध्ये एका पानाचा फोटो दिल्यास खात्रीने कळेल.'],
  dis0: ['Open Leaf doctor and take a photo of one sick leaf, or tick the signs you see. Tell me the crop and what the leaf looks like and I will try from here too.', 'पत्ती डॉक्टर खोलें और एक रोगी पत्ती की फ़ोटो लें, या लक्षण चुनें। फसल और पत्ती कैसी दिखती है बताएँ, मैं भी कोशिश करूँगी।', 'पान डॉक्टर उघडा आणि एका रोगट पानाचा फोटो घ्या, किंवा लक्षणे निवडा. पीक आणि पान कसे दिसते ते सांगा, मीही प्रयत्न करेन.'],
  hello: ['Namaste. Ask me when to spray, when to water, how much fertiliser, what a scheme gives, or what a crop sells for.', 'नमस्ते। पूछिए: कब छिड़कें, कब सिंचाई करें, कितनी खाद, किस योजना में क्या मिलता है, या किस फसल का क्या भाव है।', 'नमस्कार. विचारा: कधी फवारावे, कधी पाणी द्यावे, किती खत, कोणत्या योजनेत काय मिळते, किंवा कोणत्या पिकाचा काय भाव.'],
  schemes: ['Schemes open now: {l}. Open Schemes to see which ones fit you and what papers to carry.', 'अभी खुली योजनाएँ: {l}। योजनाएँ खोलकर देखें कि आपके लिए कौन-सी सही है और कौन से कागज़ चाहिए।', 'सध्या सुरू योजना: {l}. योजना उघडून तुमच्यासाठी कोणती योग्य आणि कोणती कागदपत्रे लागतात ते पाहा.'],
} satisfies Record<string, L3>;

const SCHEME_WORDS: [string, string[]][] = [
  ['pmkisan', ['pm kisan', 'pm-kisan', 'pmkisan', '6000', 'किस्त', 'हप्ता', 'पीएम किसान', 'पीएम-किसान', 'samman']], ['pmfby', ['insur', 'bima', 'vima', 'बीमा', 'विमा']], ['kcc', ['loan', 'credit', 'kcc', 'karz', 'karj', 'कर्ज', 'ऋण', 'लोन', 'क्रेडिट']],
  ['kusum', ['solar', 'kusum', 'सोलर', 'सौर', 'कुसुम']], ['pdmc', ['drip', 'sprinkler', 'ड्रिप', 'ठिबक', 'तुषार', 'स्प्रिंकलर']], ['pmkmy', ['pension', 'पेंशन', 'पेन्शन', 'मानधन']], ['shc', ['soil', 'मिट्टी', 'माती', 'मृदा']],
];

export interface Reply { text: string; links: string[]; found: boolean }
export function answer(question: string, l: Lang, ctx: { field: Field | null; plan: Plan | null; weather: Weather | null; today?: string }): Reply {
  const q = question.toLowerCase(), i = intentOf(q), { field, plan, weather } = ctx, today = ctx.today ?? isoDay(new Date());
  const crop = findCrop(q) ?? (field ? cropById(field.crop) : undefined);
  const r = (text: string, ...links: string[]): Reply => ({ text, links, found: true });
  const own = (id: string) => plan?.items.find((x) => x.id === id);
  switch (i) {
    case 'hello': return r(say(T.hello, l));
    case 'spray': case 'water': {
      const a = own(i);
      return a ? r([a.title.replace(/[.।]?$/, l === 'hi' || l === 'pa' ? '।' : '.'), a.body, a.why].filter(Boolean).join(' '), '/') : r(say(T.needField, l), '/fields/new');
    }
    case 'price': {
      if (!crop) return r(say(['Tell me the crop, for example "wheat price".', 'फसल बताइए, जैसे "गेहूँ का भाव"।', 'पीक सांगा, उदा. "गव्हाचा भाव".'], l), '/market');
      const m = mspOf(crop.msp);
      return r(m ? say(T.msp, l, { c: say(m.name, l), p: m.price.toLocaleString('en-IN'), y: MSP_SOURCE[m.season].year }) : say(T.noMsp, l, { c: say(crop.name, l) }), '/market');
    }
    case 'fert': {
      if (!crop) return { text: say(T.none, l), links: ['/tools'], found: false };
      const acres = field && field.crop === crop.id ? field.acres : 1, ha = acres * HA_PER_ACRE, npk = npkFor(crop, field && field.crop === crop.id ? field.soilTest : undefined), b = fertiliser(npk[0] * ha, npk[1] * ha, npk[2] * ha).kg;
      let t = say(T.fert, l, { a: acres, c: say(crop.name, l), dap: Math.round(b.dap), mop: Math.round(b.mop), urea: Math.round(b.urea) });
      if (field && field.crop === crop.id) { const n = calendar(crop, field.sown).find((x) => x.kind === 'top' && x.date >= today && !field.done.includes(x.id)); if (n) t += ` ${say(T.next, l, { t: taskText(field, n, l).title, d: fmtDate(n.date, l) })}`; }
      return r(t, '/tools');
    }
    case 'sow': return r(say(T.sow, l, { l: sowNow(Number(today.slice(5, 7))).map((c) => say(c.name, l)).join(', ') }), '/fields/new');
    case 'harvest': return field && crop ? r(say(T.harvest, l, { c: say(cropById(field.crop).name, l), d: fmtDate(addDays(field.sown, duration(cropById(field.crop))), l), n: duration(cropById(field.crop)) }), `/fields/${field.id}`) : r(say(T.needField, l), '/fields/new');
    case 'scheme': {
      const s = SCHEME_WORDS.find(([, w]) => has(q, w)), x = s && SCHEMES.find((y) => y.id === s[0]);
      return x ? r(`${say(x.name, l)}: ${say(x.give, l)}. ${say(x.detail, l)}`, '/schemes') : r(say(T.schemes, l, { l: SCHEMES.filter((y) => y.status !== 'paused').map((y) => say(y.name, l)).join(', ') }), '/schemes');
    }
    case 'weather': {
      if (!weather || !field) return r(say(T.needField, l), '/fields/new');
      const d = weather.days.filter((x) => x.d >= today).slice(0, 3).map((x) => say(T.day, l, { d: fmtDate(x.d, l, { weekday: 'long' }), lo: Math.round(x.min), hi: Math.round(x.max), r: x.rain >= 1 && x.pop >= 30 ? say(T.rain, l, { mm: Math.round(x.rain) }) : say(T.dry, l) }));
      return r(say(T.wx, l, { p: field.place.name, l: d.join('; ') }), '/');
    }
    case 'disease': {
      const syms = (Object.keys(SYM_WORDS) as Sym[]).filter((k) => has(q, SYM_WORDS[k]));
      const named = DISEASES.find((d) => (!crop || d.crop === crop.id) && d.urgency > 0 && (q.includes(d.name[0].toLowerCase()) || q.includes(d.name[1]) || q.includes(d.name[2])));
      const d = named ?? (crop ? findBySymptoms(crop.id, syms)[0]?.d : undefined);
      if (!d) return r(say(T.dis0, l), '/leaf');
      return r(`${say(T.dis, l, { n: say(d.name, l), s: say(d.signs, l) })}\n${d.now.map((a) => say(ACT[a], l)).join(' ')}\n${say(T.photo, l)}`, '/leaf');
    }
    default: return { text: say(T.none, l), links: ['/help'], found: false };
  }
}
export { rs };
