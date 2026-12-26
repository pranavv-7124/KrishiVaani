import type { L3 } from '../lib/text';
export const CHECKED = '2026-12-26';
export interface Answers { land: 'own' | 'rent' | null; acres: number; age: number; tax: boolean | null }
export interface Scheme {
  id: string; name: L3; give: L3; detail: L3; docs: L3[]; url: string; phone?: string;
  status: 'open' | 'season' | 'paused'; statusText: L3;
  /** 'yes' | 'no' | 'maybe' with the reason. */
  fit: (a: Answers) => { v: 'yes' | 'no' | 'maybe'; why: L3 };
}
const D = {
  aadhaar: ['Aadhaar card', 'आधार कार्ड', 'आधार कार्ड'], bank: ['Bank passbook', 'बैंक पासबुक', 'बँक पासबुक'],
  land: ['Land record (7/12, khatauni or similar)', 'ज़मीन के कागज़ (खतौनी, 7/12 आदि)', 'जमिनीचा उतारा (7/12, 8अ)'], mobile: ['Mobile number linked to Aadhaar', 'आधार से जुड़ा मोबाइल नंबर', 'आधारशी जोडलेला मोबाईल क्रमांक'],
  sow: ['Sowing certificate or declaration', 'बुवाई प्रमाणपत्र या घोषणा', 'पेरणी प्रमाणपत्र किंवा स्वयंघोषणा'], tenant: ['Tenancy agreement, if you rent', 'बटाई या किराये का करारनामा', 'भाडेकरार, जमीन भाड्याची असल्यास'],
  photo: ['Passport photo', 'पासपोर्ट फ़ोटो', 'पासपोर्ट फोटो'], quote: ['Quotation from an approved dealer', 'मान्य विक्रेता का कोटेशन', 'मान्यताप्राप्त विक्रेत्याचे कोटेशन'],
} satisfies Record<string, L3>;
const small = (a: Answers) => a.acres > 0 && a.acres <= 4.94;
const Y = (why: L3) => ({ v: 'yes' as const, why }), N = (why: L3) => ({ v: 'no' as const, why }), M = (why: L3) => ({ v: 'maybe' as const, why });

export const SCHEMES: Scheme[] = [
  { id: 'pmfby', name: ['PM Fasal Bima Yojana', 'प्रधानमंत्री फसल बीमा योजना', 'प्रधानमंत्री पीक विमा योजना'],
    give: ['Crop insurance for 1.5% (rabi), 2% (kharif) or 5% (commercial crops) of the insured sum', 'बीमित राशि के 1.5% (रबी), 2% (खरीफ) या 5% (नकदी फसल) पर फसल बीमा', 'विमा रकमेच्या 1.5% (रब्बी), 2% (खरीप) किंवा 5% (नगदी पिके) मध्ये पीक विमा'],
    detail: ['Covers drought, flood, hail, pests and, since kharif 2026, wild animal damage and paddy flooding where the state has notified it. Report damage within 72 hours.', 'सूखा, बाढ़, ओला, कीट, और खरीफ 2026 से जंगली जानवर व धान जलभराव (जहाँ राज्य ने अधिसूचित किया)। नुकसान की सूचना 72 घंटे में दें।', 'दुष्काळ, पूर, गारपीट, कीड, आणि खरीप 2026 पासून वन्यप्राणी व भात पाण्याखाली जाणे (राज्याने अधिसूचित केल्यास). नुकसान 72 तासांत कळवा.'],
    docs: [D.aadhaar, D.bank, D.land, D.sow, D.tenant], url: 'https://pmfby.gov.in', phone: '14447', status: 'season',
    statusText: ['Rabi enrolment usually closes 31 December. Your state sets the exact date.', 'रबी नामांकन आम तौर पर 31 दिसंबर तक। सही तारीख राज्य तय करता है।', 'रब्बी नोंदणी साधारण 31 डिसेंबरपर्यंत. नेमकी तारीख राज्य ठरवते.'],
    fit: () => Y(['Open to owners, tenants and sharecroppers growing a notified crop', 'अधिसूचित फसल उगाने वाले मालिक, किरायेदार और बटाईदार सभी के लिए', 'अधिसूचित पीक घेणारे मालक, भाडेकरू व वाटेकरी सर्वांसाठी']) },
  { id: 'pmkisan', name: ['PM-KISAN', 'पीएम-किसान', 'पीएम-किसान'], give: ['₹6,000 a year, in three payments of ₹2,000', 'साल में ₹6,000, ₹2,000 की तीन किस्तों में', 'वर्षाला ₹6,000, ₹2,000 च्या तीन हप्त्यांत'],
    detail: ['The 24th payment came on 30 October 2026. The 25th falls between December 2026 and March 2027; no date is announced. Keep e-KYC done.', '24वीं किस्त 30 अक्टूबर 2026 को आई। 25वीं दिसंबर 2026 से मार्च 2027 के बीच होगी; तारीख घोषित नहीं। ई-केवाईसी पूरा रखें।', '24वा हप्ता 30 ऑक्टोबर 2026 ला आला. 25वा डिसेंबर 2026 ते मार्च 2027 दरम्यान; तारीख जाहीर नाही. ई-केवायसी पूर्ण ठेवा.'],
    docs: [D.aadhaar, D.bank, D.land, D.mobile], url: 'https://pmkisan.gov.in', phone: '155261', status: 'open', statusText: ['Open all year', 'साल भर खुली', 'वर्षभर सुरू'],
    fit: (a) => a.land === 'rent' ? N(['The land must be in your family’s name', 'ज़मीन परिवार के नाम होनी चाहिए', 'जमीन कुटुंबाच्या नावावर हवी']) : a.tax ? N(['Families that pay income tax are left out', 'आयकर देने वाले परिवार शामिल नहीं', 'आयकर भरणारी कुटुंबे अपात्र']) : a.land === 'own' ? Y(['You own farmland; any size counts', 'आपके पास ज़मीन है; कोई भी रकबा चलेगा', 'तुमच्याकडे जमीन आहे; कितीही क्षेत्र चालते']) : M(['Needs land in your family’s name', 'परिवार के नाम ज़मीन ज़रूरी', 'कुटुंबाच्या नावावर जमीन आवश्यक']) },
  { id: 'kcc', name: ['Kisan Credit Card', 'किसान क्रेडिट कार्ड', 'किसान क्रेडिट कार्ड'], give: ['Crop loan at 7% interest, 4% if you repay on time', '7% ब्याज पर फसल ऋण, समय पर चुकाने पर 4%', '7% व्याजाने पीक कर्ज, वेळेत फेडल्यास 4%'],
    detail: ['Up to ₹2 lakh needs no collateral. RBI’s last circular applies the reduced interest up to ₹3 lakh; the Union Budget raised that limit to ₹5 lakh. Ask your bank which limit it is using.', '₹2 लाख तक बिना गिरवी। आरबीआई के पिछले परिपत्र में ब्याज छूट ₹3 लाख तक है; बजट ने सीमा ₹5 लाख की। बैंक से पूछें कि कौन-सी सीमा लागू है।', '₹2 लाखांपर्यंत तारणाशिवाय. आरबीआयच्या मागील परिपत्रकात व्याज सवलत ₹3 लाखांपर्यंत; अर्थसंकल्पाने मर्यादा ₹5 लाख केली. कोणती मर्यादा लागू आहे ते बँकेला विचारा.'],
    docs: [D.aadhaar, D.land, D.tenant, D.photo], url: 'https://www.jansamarth.in', status: 'open', statusText: ['Apply at any bank', 'किसी भी बैंक में आवेदन करें', 'कोणत्याही बँकेत अर्ज करा'],
    fit: (a) => a.land === 'rent' ? Y(['Tenants and sharecroppers can apply too', 'किरायेदार और बटाईदार भी ले सकते हैं', 'भाडेकरू व वाटेकरीही अर्ज करू शकतात']) : Y(['Open to all farmers', 'सभी किसानों के लिए', 'सर्व शेतकऱ्यांसाठी']) },
  { id: 'pdmc', name: ['Per Drop More Crop (drip and sprinkler)', 'पर ड्रॉप मोर क्रॉप (ड्रिप और स्प्रिंकलर)', 'प्रति थेंब अधिक पीक (ठिबक व तुषार)'], give: ['55% of the cost for small farmers, 45% for others', 'छोटे किसानों को लागत का 55%, बाकी को 45%', 'अल्पभूधारकांना खर्चाच्या 55%, इतरांना 45%'],
    detail: ['For up to 5 hectares. Several states add their own subsidy on top.', '5 हेक्टेयर तक। कई राज्य ऊपर से अपनी सब्सिडी भी देते हैं।', '5 हेक्टरपर्यंत. अनेक राज्ये स्वतःचे अनुदानही देतात.'],
    docs: [D.aadhaar, D.bank, D.land, D.quote], url: 'https://pdmc.da.gov.in', status: 'open', statusText: ['Apply through the state agriculture or horticulture office', 'राज्य कृषि या उद्यान विभाग से आवेदन', 'राज्य कृषी किंवा फलोत्पादन विभागामार्फत अर्ज'],
    fit: (a) => a.acres > 0 ? Y(small(a) ? ['Your land is under 2 hectares, so 55%', 'आपकी ज़मीन 2 हेक्टेयर से कम है, इसलिए 55%', 'तुमची जमीन 2 हेक्टरपेक्षा कमी, म्हणून 55%'] : ['Your land is over 2 hectares, so 45%', 'आपकी ज़मीन 2 हेक्टेयर से ज़्यादा है, इसलिए 45%', 'तुमची जमीन 2 हेक्टरपेक्षा जास्त, म्हणून 45%']) : M(['Depends on land size', 'ज़मीन के रकबे पर निर्भर', 'क्षेत्रावर अवलंबून']) },
  { id: 'shc', name: ['Soil Health Card', 'मृदा स्वास्थ्य कार्ड', 'मृदा आरोग्य पत्रिका'], give: ['A soil test with a fertiliser dose for your own field', 'मिट्टी की जाँच और आपके खेत के लिए खाद की मात्रा', 'माती परीक्षण आणि तुमच्या शेतासाठी खताची मात्रा'],
    detail: ['Use it in place of the general doses in this app. It usually saves urea.', 'इस ऐप की सामान्य मात्रा की जगह इसे मानें। अक्सर यूरिया बचता है।', 'या ॲपमधील सर्वसाधारण मात्रेऐवजी ती वापरा. बहुतेकदा युरिया वाचतो.'],
    docs: [D.aadhaar, D.land], url: 'https://soilhealth.dac.gov.in', status: 'open', statusText: ['Ask your agriculture assistant or KVK', 'कृषि सहायक या केवीके से मिलें', 'कृषी सहायक किंवा केव्हीकेला भेटा'], fit: () => Y(['Open to all farmers', 'सभी किसानों के लिए', 'सर्व शेतकऱ्यांसाठी']) },
  { id: 'pmkmy', name: ['PM Kisan Maandhan (pension)', 'पीएम किसान मानधन (पेंशन)', 'पीएम किसान मानधन (पेन्शन)'], give: ['₹3,000 a month after 60', '60 की उम्र के बाद ₹3,000 महीना', '60 वर्षांनंतर दरमहा ₹3,000'],
    detail: ['You pay ₹55 to ₹200 a month depending on the age you join, and the government pays the same.', 'जुड़ने की उम्र के हिसाब से ₹55 से ₹200 महीना आप दें, उतना ही सरकार देती है।', 'सामील होण्याच्या वयानुसार तुम्ही दरमहा ₹55 ते ₹200 भरता, तितकेच सरकार भरते.'],
    docs: [D.aadhaar, D.bank, D.land], url: 'https://maandhan.in', status: 'open', statusText: ['Join at a Common Service Centre', 'जन सेवा केंद्र (सीएससी) पर जुड़ें', 'सीएससी केंद्रावर नोंदणी करा'],
    fit: (a) => a.age > 40 ? N(['You must join between 18 and 40', 'जुड़ने की उम्र 18 से 40 है', 'सामील होण्याचे वय 18 ते 40']) : a.acres > 4.94 ? N(['Only for land up to 2 hectares', 'केवल 2 हेक्टेयर तक ज़मीन वालों के लिए', 'फक्त 2 हेक्टरपर्यंत जमीनधारकांसाठी']) : a.age >= 18 && small(a) && a.land === 'own' ? Y(['Age and land both fit', 'उम्र और ज़मीन दोनों ठीक', 'वय आणि जमीन दोन्ही योग्य']) : M(['For ages 18 to 40 with up to 2 hectares', '18 से 40 वर्ष, 2 हेक्टेयर तक ज़मीन', 'वय 18 ते 40, 2 हेक्टरपर्यंत जमीन']) },
  { id: 'aif', name: ['Agriculture Infrastructure Fund', 'कृषि अवसंरचना कोष', 'कृषी पायाभूत सुविधा निधी'], give: ['3% off the interest on loans up to ₹2 crore', '₹2 करोड़ तक के ऋण पर ब्याज में 3% छूट', '₹2 कोटीपर्यंतच्या कर्जावर व्याजात 3% सवलत'],
    detail: ['For a store, cold room, sorting unit or similar after-harvest building. Also open to groups and FPOs.', 'गोदाम, कोल्ड रूम, छँटाई इकाई जैसी कटाई-बाद सुविधा के लिए। समूह और एफपीओ भी।', 'गोदाम, शीतगृह, प्रतवारी केंद्र अशा काढणीपश्चात सुविधेसाठी. गट व एफपीओही पात्र.'],
    docs: [D.aadhaar, D.bank, D.land, D.quote], url: 'https://agriinfra.dac.gov.in', status: 'open', statusText: ['Apply online, then through a bank', 'पहले ऑनलाइन, फिर बैंक से', 'आधी ऑनलाइन, मग बँकेमार्फत'], fit: () => M(['Only if you plan to build storage or processing', 'केवल भंडारण या प्रसंस्करण बनाना हो तो', 'साठवण किंवा प्रक्रिया उभारायची असल्यासच']) },
  { id: 'kusum', name: ['PM-KUSUM (solar pumps)', 'पीएम-कुसुम (सोलर पंप)', 'पीएम-कुसुम (सौर पंप)'], give: ['Not taking new applications now', 'अभी नए आवेदन नहीं लिए जा रहे', 'सध्या नवीन अर्ज घेतले जात नाहीत'],
    detail: ['The first phase has closed and PM-KUSUM 2.0 had not been approved in early December 2026. Do not pay anyone who offers to register you now. Some states run their own pump schemes.', 'पहला चरण बंद हो चुका है और दिसंबर 2026 की शुरुआत तक 2.0 मंज़ूर नहीं था। अभी पंजीकरण के नाम पर किसी को पैसे न दें। कुछ राज्यों की अपनी योजनाएँ हैं।', 'पहिला टप्पा बंद झाला असून डिसेंबर 2026 च्या सुरुवातीला 2.0 मंजूर नव्हते. आता नोंदणीसाठी कोणालाही पैसे देऊ नका. काही राज्यांच्या स्वतःच्या योजना आहेत.'],
    docs: [], url: 'https://pmkusum.mnre.gov.in', status: 'paused', statusText: ['Paused', 'रुकी हुई', 'थांबलेली'], fit: () => N(['Closed for now', 'अभी बंद', 'सध्या बंद']) },
];

export interface Line { id: string; name: L3; what: L3; tel: string }
export const HELPLINES: Line[] = [
  { id: 'kcc', name: ['Kisan Call Centre', 'किसान कॉल सेंटर', 'किसान कॉल सेंटर'], what: ['Talk to a farm adviser in your language. Free.', 'अपनी भाषा में कृषि सलाहकार से बात करें। मुफ़्त।', 'तुमच्या भाषेत कृषी सल्लागाराशी बोला. मोफत.'], tel: '18001801551' },
  { id: 'vistaar', name: ['Bharat-VISTAAR', 'भारत-विस्तार', 'भारत-विस्तार'], what: ['The government’s voice assistant for crops, schemes and mandi prices.', 'फसल, योजना और मंडी भाव के लिए सरकार की आवाज़ सेवा।', 'पीक, योजना व बाजारभावासाठी सरकारची आवाज सेवा.'], tel: '155261' },
  { id: 'krph', name: ['Crop insurance', 'फसल बीमा', 'पीक विमा'], what: ['Report crop damage within 72 hours, or follow up a claim.', '72 घंटे में नुकसान की सूचना दें, या दावे की स्थिति जानें।', '72 तासांत नुकसान कळवा, किंवा दाव्याची स्थिती विचारा.'], tel: '14447' },
  { id: '1962', name: ['Animal doctor', 'पशु चिकित्सक', 'पशुवैद्य'], what: ['A mobile vet for sick cattle, goats and poultry, in most states.', 'बीमार पशु और मुर्गी के लिए चलता-फिरता चिकित्सक, ज़्यादातर राज्यों में।', 'आजारी जनावरे व कोंबड्यांसाठी फिरते पशुवैद्य, बहुतेक राज्यांत.'], tel: '1962' },
  { id: '112', name: ['Emergency', 'आपातकाल', 'आपत्कालीन'], what: ['Pesticide poisoning, snake bite or accident: call at once.', 'कीटनाशक का ज़हर, साँप का काटना या दुर्घटना: तुरंत कॉल करें।', 'कीटकनाशक विषबाधा, सर्पदंश किंवा अपघात: ताबडतोब फोन करा.'], tel: '112' },
];
