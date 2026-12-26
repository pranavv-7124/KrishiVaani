import { json } from './_shared.js';
/** Tells the page which online extras are switched on, without revealing any key. */
export function GET(): Response { return json({ ai: !!process.env.GEMINI_API_KEY, mandi: !!process.env.DATA_GOV_IN_KEY }); }
