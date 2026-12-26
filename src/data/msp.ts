import type { L3 } from '../lib/i18n';
/** Minimum support prices, rupees per quintal. Government of India, CCEA decisions. */
export interface Msp { id: string; name: L3; price: number; prev: number; season: 'kharif' | 'rabi' }
export const MSP_SOURCE = {
  kharif: { year: '2026-27', on: '13 May 2026', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2260617' },
  rabi: { year: '2027-28', on: '30 September 2026', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2316956' },
};
export const MSP: Msp[] = [
  { id: 'wheat', name: ['Wheat', 'गेहूँ', 'गहू'], price: 2610, prev: 2585, season: 'rabi' },
  { id: 'barley', name: ['Barley', 'जौ', 'सातू'], price: 2286, prev: 2150, season: 'rabi' },
  { id: 'gram', name: ['Gram (chana)', 'चना', 'हरभरा'], price: 5958, prev: 5875, season: 'rabi' },
  { id: 'masur', name: ['Lentil (masur)', 'मसूर', 'मसूर'], price: 7390, prev: 7000, season: 'rabi' },
  { id: 'mustard', name: ['Mustard', 'सरसों', 'मोहरी'], price: 6613, prev: 6200, season: 'rabi' },
  { id: 'safflower', name: ['Safflower', 'कुसुम', 'करडई'], price: 7215, prev: 6540, season: 'rabi' },
  { id: 'paddy', name: ['Paddy (common)', 'धान (सामान्य)', 'भात (सामान्य)'], price: 2441, prev: 2369, season: 'kharif' },
  { id: 'jowar', name: ['Jowar (hybrid)', 'ज्वार (संकर)', 'ज्वारी (संकरित)'], price: 4023, prev: 3699, season: 'kharif' },
  { id: 'bajra', name: ['Bajra', 'बाजरा', 'बाजरी'], price: 2900, prev: 2775, season: 'kharif' },
  { id: 'ragi', name: ['Ragi', 'रागी', 'नाचणी'], price: 5205, prev: 4886, season: 'kharif' },
  { id: 'maize', name: ['Maize', 'मक्का', 'मका'], price: 2410, prev: 2400, season: 'kharif' },
  { id: 'tur', name: ['Tur (arhar)', 'अरहर', 'तूर'], price: 8450, prev: 8000, season: 'kharif' },
  { id: 'moong', name: ['Moong', 'मूंग', 'मूग'], price: 8780, prev: 8768, season: 'kharif' },
  { id: 'urad', name: ['Urad', 'उड़द', 'उडीद'], price: 8200, prev: 7800, season: 'kharif' },
  { id: 'groundnut', name: ['Groundnut', 'मूंगफली', 'भुईमूग'], price: 7517, prev: 7263, season: 'kharif' },
  { id: 'sunflower', name: ['Sunflower seed', 'सूरजमुखी', 'सूर्यफूल'], price: 8343, prev: 7721, season: 'kharif' },
  { id: 'soybean', name: ['Soybean (yellow)', 'सोयाबीन (पीला)', 'सोयाबीन (पिवळे)'], price: 5708, prev: 5328, season: 'kharif' },
  { id: 'sesamum', name: ['Sesame', 'तिल', 'तीळ'], price: 10346, prev: 9846, season: 'kharif' },
  { id: 'niger', name: ['Niger seed', 'रामतिल', 'कारळे'], price: 10052, prev: 9537, season: 'kharif' },
  { id: 'cotton', name: ['Cotton (medium staple)', 'कपास (मध्यम रेशा)', 'कापूस (मध्यम धागा)'], price: 8267, prev: 7710, season: 'kharif' },
];
export const mspOf = (id?: string) => MSP.find((m) => m.id === id);
