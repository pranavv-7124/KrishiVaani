import type { L3 } from '../lib/text';

/** Growth stages, in FAO-56 order. */
export type Stage = 'ini' | 'dev' | 'mid' | 'late';
export type CropId =
  | 'wheat' | 'rice' | 'maize' | 'cotton' | 'soybean' | 'sugarcane' | 'gram' | 'mustard' | 'groundnut'
  | 'tur' | 'jowar' | 'tomato' | 'potato' | 'onion' | 'chilli' | 'grapes';

/** How the living field draws the plant. */
export type Shape = 'grass' | 'tall' | 'bush' | 'low' | 'vine';

export interface Crop {
  id: CropId;
  name: L3;
  /** Extra words people type or say for this crop. */
  aka: string[];
  shape: Shape;
  /** Colour of the grain, boll, flower or fruit when it shows. */
  fruit: string;
  /** Days in each stage. FAO-56 Table 11 where listed, shortened to common Indian durations. */
  days: [number, number, number, number];
  /** Crop coefficients. FAO-56 Table 12. */
  kc: [number, number, number];
  /** Effective root depth at full cover, metres (FAO-56 Table 22, lower half of the range). */
  root: number;
  /** Fraction of available water that can be used before the crop is stressed (FAO-56 Table 22). */
  p: number;
  /** General recommendation, kg per hectare of N, P2O5, K2O for an irrigated crop. */
  npk: [number, number, number];
  /** Share of nitrogen at sowing, then [days after sowing, share]. */
  split: { basal: number; top: [number, number][] };
  /** Sowing windows as [first month, last month], 1 to 12. */
  sow: { season: 'kharif' | 'rabi' | 'summer'; from: number; to: number }[];
  /** Days after sowing when missing water costs the most yield. */
  critical: { day: number; what: L3 }[];
  /** Seed rate in kg per acre, where seed is sold by weight. */
  seed?: [number, number];
  /** Usual irrigated yield, quintals per acre. */
  yield: [number, number];
  msp?: string;
  /** Name used by the Agmarknet price feed. */
  mandi: string;
}

export const CROPS: Crop[] = [
  { id: 'wheat', name: ['Wheat', 'गेहूँ', 'गहू'], aka: ['ઘઉં', 'ਕਣਕ', 'గోధుమ', 'gehu', 'gehun', 'gahu', 'गेहूं', 'गव्हा'], shape: 'grass', fruit: '#E3B341',
    days: [15, 25, 50, 30], kc: [0.7, 1.15, 0.35], root: 1.0, p: 0.55, npk: [120, 60, 40],
    split: { basal: 0.5, top: [[21, 0.25], [45, 0.25]] }, sow: [{ season: 'rabi', from: 11, to: 12 }],
    critical: [
      { day: 21, what: ['Crown roots are forming', 'शीर्ष जड़ें बन रही हैं', 'मुकुटमुळे फुटत आहेत'] },
      { day: 65, what: ['Flowering', 'फूल आने का समय', 'फुलोरा'] },
      { day: 85, what: ['Grain is filling with milk', 'दाने में दूध भर रहा है', 'दाण्यात चीक भरत आहे'] }],
    seed: [40, 50], yield: [16, 22], msp: 'wheat', mandi: 'Wheat' },
  { id: 'rice', name: ['Paddy', 'धान', 'भात'], aka: ['ડાંગર', 'ਝੋਨ', 'వరి', 'rice', 'dhan', 'chawal', 'bhat', 'चावल', 'तांदूळ', 'भाता'], shape: 'grass', fruit: '#D9B24A',
    days: [25, 30, 45, 30], kc: [1.05, 1.2, 0.75], root: 0.5, p: 0.2, npk: [120, 60, 40],
    split: { basal: 0.5, top: [[25, 0.25], [55, 0.25]] }, sow: [{ season: 'kharif', from: 6, to: 7 }, { season: 'rabi', from: 11, to: 1 }],
    critical: [
      { day: 30, what: ['Tillering', 'कल्ले निकल रहे हैं', 'फुटवे येत आहेत'] },
      { day: 70, what: ['Flowering', 'फूल आने का समय', 'फुलोरा'] }],
    seed: [8, 12], yield: [18, 25], msp: 'paddy', mandi: 'Paddy(Dhan)(Common)' },
  { id: 'maize', name: ['Maize', 'मक्का', 'मका'], aka: ['મકાઈ', 'ਮੱਕੀ', 'మొక్కజొన్న', 'makka', 'corn', 'maka', 'bhutta', 'मक्के', 'मक्या'], shape: 'tall', fruit: '#F2C230',
    days: [20, 30, 40, 25], kc: [0.3, 1.2, 0.5], root: 1.0, p: 0.55, npk: [120, 60, 40],
    split: { basal: 0.34, top: [[30, 0.33], [50, 0.33]] }, sow: [{ season: 'kharif', from: 6, to: 7 }, { season: 'rabi', from: 10, to: 11 }],
    critical: [{ day: 55, what: ['Tassels and silks are out', 'नर मंजरी और रेशे निकल रहे हैं', 'तुरा आणि स्त्रीकेसर येत आहेत'] }],
    seed: [8, 10], yield: [20, 28], msp: 'maize', mandi: 'Maize' },
  { id: 'cotton', name: ['Cotton', 'कपास', 'कापूस'], aka: ['કપાસ', 'ਕਪਾਹ', 'ਨਰਮ', 'పత్తి', 'kapas', 'kapus', 'kapaas', 'नरमा', 'कापसा'], shape: 'bush', fruit: '#FFFFFF',
    days: [30, 50, 55, 45], kc: [0.35, 1.15, 0.6], root: 1.0, p: 0.65, npk: [120, 60, 60],
    split: { basal: 0.34, top: [[30, 0.33], [60, 0.33]] }, sow: [{ season: 'kharif', from: 5, to: 7 }],
    critical: [{ day: 60, what: ['Squares and flowers are forming', 'कलियाँ और फूल बन रहे हैं', 'पाते आणि फुले लागत आहेत'] }, { day: 95, what: ['Bolls are filling', 'टिंडे भर रहे हैं', 'बोंडे भरत आहेत'] }],
    yield: [8, 12], msp: 'cotton', mandi: 'Cotton' },
  { id: 'soybean', name: ['Soybean', 'सोयाबीन', 'सोयाबीन'], aka: ['સોયાબીન', 'ਸੋਇਆਬੀਨ', 'సోయా', 'soya', 'soyabean', 'soyabin'], shape: 'low', fruit: '#C9A24B',
    days: [15, 20, 45, 20], kc: [0.4, 1.15, 0.5], root: 0.6, p: 0.5, npk: [30, 60, 40],
    split: { basal: 1, top: [] }, sow: [{ season: 'kharif', from: 6, to: 7 }],
    critical: [{ day: 65, what: ['Pods are filling', 'फलियाँ भर रही हैं', 'शेंगा भरत आहेत'] }],
    seed: [26, 30], yield: [8, 12], msp: 'soybean', mandi: 'Soyabean' },
  { id: 'sugarcane', name: ['Sugarcane', 'गन्ना', 'ऊस'], aka: ['શેરડી', 'ਗੰਨ', 'చెరకు', 'ganna', 'oos', 'गन्ने', 'उसा'], shape: 'tall', fruit: '#9C6BB0',
    days: [35, 60, 190, 80], kc: [0.4, 1.25, 0.75], root: 1.2, p: 0.65, npk: [250, 115, 115],
    split: { basal: 0.1, top: [[45, 0.4], [70, 0.1], [120, 0.4]] }, sow: [{ season: 'rabi', from: 10, to: 11 }, { season: 'summer', from: 1, to: 3 }, { season: 'kharif', from: 7, to: 8 }],
    critical: [{ day: 90, what: ['Tillering', 'कल्ले निकल रहे हैं', 'फुटवे येत आहेत'] }, { day: 180, what: ['Grand growth', 'तेज़ बढ़वार', 'जोमदार वाढ'] }],
    yield: [300, 450], mandi: 'Sugarcane' },
  { id: 'gram', name: ['Gram (chana)', 'चना', 'हरभरा'], aka: ['ચણા', 'ਛੋਲ', 'శనగ', 'chana', 'chickpea', 'harbhara', 'gram', 'चने', 'हरभऱ्या'], shape: 'low', fruit: '#B88AC8',
    days: [20, 30, 35, 20], kc: [0.4, 1.0, 0.35], root: 0.6, p: 0.5, npk: [25, 50, 30],
    split: { basal: 1, top: [] }, sow: [{ season: 'rabi', from: 10, to: 11 }],
    critical: [{ day: 45, what: ['Just before flowering', 'फूल आने से ठीक पहले', 'फुलोऱ्याच्या अगदी आधी'] }, { day: 70, what: ['Pods are filling', 'फलियाँ भर रही हैं', 'घाटे भरत आहेत'] }],
    seed: [26, 34], yield: [7, 10], msp: 'gram', mandi: 'Bengal Gram(Gram)(Whole)' },
  { id: 'mustard', name: ['Mustard', 'सरसों', 'मोहरी'], aka: ['રાઈ', 'સરસવ', 'ਸਰ੍ਹੋਂ', 'ఆవాల', 'sarson', 'sarso', 'mohari', 'rai', 'राई'], shape: 'bush', fruit: '#F7D21E',
    days: [20, 30, 40, 25], kc: [0.35, 1.1, 0.35], root: 1.0, p: 0.6, npk: [80, 40, 40],
    split: { basal: 0.5, top: [[30, 0.5]] }, sow: [{ season: 'rabi', from: 10, to: 11 }],
    critical: [{ day: 35, what: ['Just before flowering', 'फूल आने से ठीक पहले', 'फुलोऱ्याच्या अगदी आधी'] }, { day: 75, what: ['Pods are filling', 'फलियाँ भर रही हैं', 'शेंगा भरत आहेत'] }],
    seed: [1.5, 2], yield: [7, 10], msp: 'mustard', mandi: 'Mustard' },
  { id: 'groundnut', name: ['Groundnut', 'मूंगफली', 'भुईमूग'], aka: ['મગફળી', 'ਮੂੰਗਫਲੀ', 'వేరుశనగ', 'moongfali', 'mungfali', 'bhuimug', 'peanut', 'भुईमुगा'], shape: 'low', fruit: '#F2B233',
    days: [20, 30, 40, 25], kc: [0.4, 1.15, 0.6], root: 0.5, p: 0.5, npk: [25, 50, 40],
    split: { basal: 1, top: [] }, sow: [{ season: 'kharif', from: 6, to: 7 }, { season: 'summer', from: 1, to: 2 }],
    critical: [{ day: 40, what: ['Flowers are sending pegs down', 'सुइयाँ ज़मीन में जा रही हैं', 'आऱ्या जमिनीत जात आहेत'] }, { day: 70, what: ['Pods are filling', 'फलियाँ भर रही हैं', 'शेंगा भरत आहेत'] }],
    seed: [40, 50], yield: [8, 12], msp: 'groundnut', mandi: 'Groundnut' },
  { id: 'tur', name: ['Tur (arhar)', 'अरहर', 'तूर'], aka: ['તુવેર', 'ਅਰਹਰ', 'కంది', 'arhar', 'toor', 'tur', 'pigeon', 'तुअर', 'तुरी'], shape: 'bush', fruit: '#F0B429',
    days: [30, 50, 60, 30], kc: [0.4, 1.05, 0.5], root: 1.0, p: 0.55, npk: [25, 50, 25],
    split: { basal: 1, top: [] }, sow: [{ season: 'kharif', from: 6, to: 7 }],
    critical: [{ day: 95, what: ['Flowering', 'फूल आने का समय', 'फुलोरा'] }, { day: 130, what: ['Pods are filling', 'फलियाँ भर रही हैं', 'शेंगा भरत आहेत'] }],
    seed: [5, 7], yield: [6, 9], msp: 'tur', mandi: 'Arhar (Tur/Red Gram)(Whole)' },
  { id: 'jowar', name: ['Jowar', 'ज्वार', 'ज्वारी'], aka: ['જુવાર', 'ਜਵਾਰ', 'జొన్న', 'jwar', 'jwari', 'sorghum', 'jawar'], shape: 'tall', fruit: '#D8C9A0',
    days: [20, 35, 40, 25], kc: [0.3, 1.05, 0.55], root: 1.0, p: 0.55, npk: [80, 40, 40],
    split: { basal: 0.5, top: [[30, 0.5]] }, sow: [{ season: 'kharif', from: 6, to: 7 }, { season: 'rabi', from: 9, to: 10 }],
    critical: [{ day: 60, what: ['Heads are emerging', 'बालियाँ निकल रही हैं', 'कणसे बाहेर पडत आहेत'] }],
    seed: [3, 4], yield: [10, 15], msp: 'jowar', mandi: 'Jowar(Sorghum)' },
  { id: 'tomato', name: ['Tomato', 'टमाटर', 'टोमॅटो'], aka: ['ટામેટ', 'ਟਮਾਟਰ', 'టమాట', 'tamatar', 'tamater', 'टमाटो'], shape: 'bush', fruit: '#E03A22',
    days: [25, 35, 45, 25], kc: [0.6, 1.15, 0.8], root: 0.7, p: 0.4, npk: [150, 75, 75],
    split: { basal: 0.34, top: [[30, 0.33], [50, 0.33]] }, sow: [{ season: 'kharif', from: 6, to: 7 }, { season: 'rabi', from: 9, to: 12 }, { season: 'summer', from: 1, to: 2 }],
    critical: [{ day: 45, what: ['Flowers are setting fruit', 'फूल से फल बन रहे हैं', 'फुलांचे फळात रूपांतर होत आहे'] }],
    yield: [160, 240], mandi: 'Tomato' },
  { id: 'potato', name: ['Potato', 'आलू', 'बटाटा'], aka: ['બટાટ', 'ਆਲੂ', 'బంగాళాదుంప', 'ఆలు', 'aloo', 'alu', 'batata', 'बटाटे', 'बटाट्या'], shape: 'low', fruit: '#E9E2F5',
    days: [20, 30, 35, 20], kc: [0.5, 1.15, 0.75], root: 0.4, p: 0.35, npk: [150, 80, 100],
    split: { basal: 0.5, top: [[30, 0.5]] }, sow: [{ season: 'rabi', from: 10, to: 11 }],
    critical: [{ day: 35, what: ['Tubers are starting', 'कंद बनना शुरू', 'कंद धरू लागले आहेत'] }, { day: 60, what: ['Tubers are swelling', 'कंद बढ़ रहे हैं', 'कंद फुगत आहेत'] }],
    seed: [800, 1000], yield: [90, 130], mandi: 'Potato' },
  { id: 'onion', name: ['Onion', 'प्याज', 'कांदा'], aka: ['ડુંગળી', 'ਪਿਆਜ਼', 'ఉల్లి', 'pyaz', 'pyaaz', 'kanda', 'kaanda', 'प्याज़', 'कांदे', 'कांद्या'], shape: 'grass', fruit: '#C2578C',
    days: [20, 30, 50, 25], kc: [0.7, 1.05, 0.75], root: 0.35, p: 0.3, npk: [100, 50, 50],
    split: { basal: 0.34, top: [[30, 0.33], [45, 0.33]] }, sow: [{ season: 'kharif', from: 7, to: 8 }, { season: 'rabi', from: 11, to: 1 }],
    critical: [{ day: 60, what: ['Bulbs are swelling', 'गाँठ बढ़ रही है', 'कांदा पोसत आहे'] }],
    seed: [3, 4], yield: [90, 130], mandi: 'Onion' },
  { id: 'chilli', name: ['Chilli', 'मिर्च', 'मिरची'], aka: ['મરચ', 'ਮਿਰਚ', 'మిర్చి', 'మిరప', 'mirch', 'mirchi', 'capsicum', 'shimla', 'pepper', 'chili'], shape: 'bush', fruit: '#D3261B',
    days: [30, 35, 60, 35], kc: [0.6, 1.05, 0.9], root: 0.5, p: 0.3, npk: [100, 50, 50],
    split: { basal: 0.34, top: [[30, 0.33], [60, 0.33]] }, sow: [{ season: 'kharif', from: 6, to: 8 }, { season: 'rabi', from: 9, to: 11 }],
    critical: [{ day: 50, what: ['Flowering', 'फूल आने का समय', 'फुलोरा'] }],
    yield: [35, 55], mandi: 'Green Chilli' },
  { id: 'grapes', name: ['Grapes', 'अंगूर', 'द्राक्ष'], aka: ['દ્રાક્ષ', 'ਅੰਗੂਰ', 'ద్రాక్ష', 'angoor', 'angur', 'draksh', 'grape', 'द्राक्षे', 'द्राक्षा'], shape: 'vine', fruit: '#7FA63A',
    days: [20, 35, 60, 25], kc: [0.3, 0.85, 0.45], root: 1.0, p: 0.4, npk: [300, 250, 300],
    split: { basal: 0.4, top: [[40, 0.3], [70, 0.3]] }, sow: [{ season: 'rabi', from: 9, to: 11 }],
    critical: [{ day: 45, what: ['Flowers are setting berries', 'फूल से दाने बन रहे हैं', 'फुलांतून मणी धरत आहेत'] }, { day: 90, what: ['Berries are swelling', 'दाने बढ़ रहे हैं', 'मणी फुगत आहेत'] }],
    yield: [80, 120], mandi: 'Grapes' },
];

export const cropById = (id: string) => CROPS.find((c) => c.id === id)!;
export const duration = (c: Crop) => c.days.reduce((a, b) => a + b, 0);

export const STAGE_NAME: Record<Stage, L3> = {
  ini: ['Establishing', 'जमाव', 'उगवण'],
  dev: ['Growing leaves', 'बढ़वार', 'शाकीय वाढ'],
  mid: ['Peak growth', 'पूरी बढ़वार', 'भर वाढ'],
  late: ['Ripening', 'पकाव', 'पक्वता'],
};

export type Soil = 'black' | 'loam' | 'sandy' | 'red';
export const SOILS: { id: Soil; name: L3; /** available water, mm per metre */ taw: number }[] = [
  { id: 'black', name: ['Black cotton soil', 'काली मिट्टी', 'काळी माती'], taw: 180 },
  { id: 'loam', name: ['Loam or alluvial', 'दोमट मिट्टी', 'पोयटा माती'], taw: 150 },
  { id: 'red', name: ['Red soil', 'लाल मिट्टी', 'लाल माती'], taw: 110 },
  { id: 'sandy', name: ['Sandy soil', 'रेतीली मिट्टी', 'वाळूची माती'], taw: 80 },
];
