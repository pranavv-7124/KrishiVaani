import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const lovableApiKey = Deno.env.get('LOVABLE_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Comprehensive disease knowledge base for Indian crops
const diseaseDatabase = {
  rice: [
    { name: "Rice Blast", symptoms: ["Diamond-shaped spots with gray centers", "Neck rot", "Panicle infection"], severity: "high", treatment: "Tricyclazole (0.6g/L) or Carbendazim (1g/L)", prevention: "Use resistant varieties (Pusa Basmati 1121, IR-36), maintain spacing", scientificName: "Magnaporthe oryzae" },
    { name: "Brown Spot", symptoms: ["Circular brown spots with yellow halos", "Grain discoloration"], severity: "medium", treatment: "Mancozeb (2.5g/L) or Copper oxychloride", prevention: "Balanced fertilization, seed treatment", scientificName: "Bipolaris oryzae" },
    { name: "Bacterial Blight", symptoms: ["Water-soaked lesions turning white", "Leaf curling", "Kresek symptom"], severity: "high", treatment: "Streptocycline (0.5g/L) + Copper oxychloride", prevention: "Resistant varieties (Pusa 6A, IR-20)", scientificName: "Xanthomonas oryzae" },
    { name: "Sheath Blight", symptoms: ["Oval lesions on leaf sheaths", "Web-like mycelium", "Lodging"], severity: "medium", treatment: "Validamycin (2ml/L) or Hexaconazole", prevention: "Reduce plant density, balanced NPK", scientificName: "Rhizoctonia solani" },
    { name: "Stem Borer", symptoms: ["Dead heart", "White ear heads", "Bore holes"], severity: "high", treatment: "Cartap hydrochloride (2g/L)", prevention: "Early planting, remove stubbles", scientificName: "Scirpophaga incertulas" }
  ],
  wheat: [
    { name: "Leaf Rust", symptoms: ["Orange-red pustules on leaves", "Premature leaf drying"], severity: "high", treatment: "Propiconazole (0.1%) or Tebuconazole", prevention: "Timely sowing (Nov 1-20), resistant varieties (HD 2967, PBW 343)", scientificName: "Puccinia triticina" },
    { name: "Stem Rust", symptoms: ["Red-brown pustules on stems", "Weakened stalks"], severity: "critical", treatment: "Tebuconazole + Trifloxystrobin", prevention: "Use certified seeds, destroy volunteer plants", scientificName: "Puccinia graminis" },
    { name: "Yellow Rust", symptoms: ["Yellow pustules in stripes", "Stunted growth"], severity: "high", treatment: "Propiconazole (0.1%)", prevention: "Resistant varieties, avoid late sowing", scientificName: "Puccinia striiformis" },
    { name: "Loose Smut", symptoms: ["Black powdery spores replace grain"], severity: "medium", treatment: "Seed treatment with Carboxin + Thiram (2g/kg)", prevention: "Hot water seed treatment (52°C, 11 min)", scientificName: "Ustilago tritici" },
    { name: "Powdery Mildew", symptoms: ["White powdery growth on leaves", "Reduced photosynthesis"], severity: "medium", treatment: "Sulfur (3g/L) or Triadimefon", prevention: "Proper spacing, balanced nitrogen", scientificName: "Blumeria graminis" }
  ],
  cotton: [
    { name: "American Bollworm", symptoms: ["Bore holes in bolls", "Flower and square damage", "Frass"], severity: "very high", treatment: "Emamectin benzoate (0.5g/L) or Chlorantraniliprole", prevention: "Bt cotton, pheromone traps, NPV spray", scientificName: "Helicoverpa armigera" },
    { name: "Fusarium Wilt", symptoms: ["Yellowing and wilting", "Vascular browning", "Plant death"], severity: "high", treatment: "Carbendazim soil drench (2g/L), remove infected plants", prevention: "Resistant varieties, crop rotation with cereals", scientificName: "Fusarium oxysporum" },
    { name: "Leaf Curl Virus", symptoms: ["Upward leaf curling", "Vein thickening", "Stunting"], severity: "high", treatment: "Control whitefly vectors with Imidacloprid (0.3ml/L)", prevention: "Virus-resistant varieties, early removal of infected plants", scientificName: "Cotton leaf curl virus" },
    { name: "Whitefly", symptoms: ["Honeydew secretion", "Sooty mold", "Leaf yellowing"], severity: "medium", treatment: "Spiromesifen (0.8ml/L) or Diafenthiuron", prevention: "Yellow sticky traps, neem oil spray", scientificName: "Bemisia tabaci" }
  ],
  tomato: [
    { name: "Early Blight", symptoms: ["Concentric ring spots", "Target lesions", "Stem lesions"], severity: "medium", treatment: "Mancozeb (2.5g/L) or Chlorothalonil every 7 days", prevention: "Crop rotation, remove debris, proper spacing", scientificName: "Alternaria solani" },
    { name: "Late Blight", symptoms: ["Water-soaked brown spots", "White mold underneath", "Fruit rot"], severity: "very high", treatment: "Metalaxyl + Mancozeb (2g/L), Dimethomorph", prevention: "Resistant varieties, avoid overhead irrigation", scientificName: "Phytophthora infestans" },
    { name: "Leaf Curl Virus", symptoms: ["Severe leaf curling", "Plant stunting", "Reduced fruiting"], severity: "high", treatment: "Control whitefly with Thiamethoxam (0.3g/L)", prevention: "Virus-free seedlings, yellow sticky traps", scientificName: "Tomato leaf curl virus" },
    { name: "Bacterial Wilt", symptoms: ["Sudden wilting", "Vascular browning", "Bacterial ooze"], severity: "high", treatment: "Remove infected plants, soil solarization", prevention: "Crop rotation, resistant varieties", scientificName: "Ralstonia solanacearum" }
  ],
  potato: [
    { name: "Late Blight", symptoms: ["Dark water-soaked spots", "White fungal growth", "Tuber rot"], severity: "very high", treatment: "Metalaxyl-M + Mancozeb (2.5g/L) preventive", prevention: "Resistant varieties (Kufri Giriraj), earthing up", scientificName: "Phytophthora infestans" },
    { name: "Early Blight", symptoms: ["Target spot lesions", "Stem girdling", "Tuber infections"], severity: "medium", treatment: "Azoxystrobin (1g/L) or Difenoconazole", prevention: "Crop rotation, certified seeds, balanced nutrition", scientificName: "Alternaria solani" }
  ],
  sugarcane: [
    { name: "Red Rot", symptoms: ["Reddening with white patches internally", "Sour smell", "Drying"], severity: "very high", treatment: "Hot water sett treatment (52°C, 30 min), Carbendazim dip", prevention: "Resistant varieties (Co 0238, CoC 671), crop rotation", scientificName: "Colletotrichum falcatum" },
    { name: "Smut", symptoms: ["Long whip-like structures", "Black spores", "Growth from shoot"], severity: "high", treatment: "Remove and burn infected shoots, systemic fungicide", prevention: "Disease-free setts, resistant varieties", scientificName: "Sporisorium scitamineum" }
  ],
  maize: [
    { name: "Stem Borer", symptoms: ["Pin-holes on leaves", "Stem bore holes", "Dead heart", "Frass"], severity: "high", treatment: "Carbofuran granules (1kg/acre) in whorl, Chlorantraniliprole", prevention: "Early sowing, remove residues, pheromone traps", scientificName: "Chilo partellus" },
    { name: "Turcicum Blight", symptoms: ["Long elliptical gray-green lesions", "Blighted leaf areas"], severity: "medium", treatment: "Mancozeb (2.5g/L) at 10-day intervals", prevention: "Resistant hybrids, balanced fertilization", scientificName: "Exserohilum turcicum" }
  ],
  chilli: [
    { name: "Leaf Curl", symptoms: ["Leaf curling and crinkling", "Stunted growth", "Reduced yield"], severity: "high", treatment: "Control whitefly vectors with Imidacloprid", prevention: "Virus-free seedlings, rogue out infected plants", scientificName: "Chilli leaf curl virus" },
    { name: "Die-back", symptoms: ["Tip drying", "Stem lesions", "Defoliation"], severity: "medium", treatment: "Copper oxychloride (3g/L) or Bordeaux mixture", prevention: "Proper drainage, avoid injuries", scientificName: "Colletotrichum capsici" }
  ],
  onion: [
    { name: "Purple Blotch", symptoms: ["Purple spots with white centers", "Leaf blight"], severity: "medium", treatment: "Mancozeb (2.5g/L) or Copper fungicide", prevention: "Crop rotation, avoid overhead irrigation", scientificName: "Alternaria porri" },
    { name: "Stemphylium Blight", symptoms: ["Small yellow flecks becoming necrotic", "Leaf blight"], severity: "medium", treatment: "Azoxystrobin (1ml/L)", prevention: "Proper spacing, balanced nutrition", scientificName: "Stemphylium vesicarium" }
  ]
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, cropType, symptoms, location } = await req.json();
    
    console.log('Disease detection request:', { cropType, symptoms, location });

    // Build disease detection prompt
    const context = `You are an expert plant pathologist and agricultural scientist specializing in crop disease identification.

Crop Type: ${cropType || 'Unknown'}
Location: ${location || 'Not specified'}
Reported Symptoms: ${symptoms || 'Visual analysis only'}

Disease Database for ${cropType}:
${cropType && diseaseDatabase[cropType.toLowerCase()] ? JSON.stringify(diseaseDatabase[cropType.toLowerCase()], null, 2) : 'General disease knowledge'}

Instructions:
1. Analyze the image for visible disease symptoms
2. Identify the most likely disease(s) based on visual cues
3. Provide confidence level (0-100%)
4. Suggest severity level (low, medium, high, critical)
5. Recommend immediate treatment options
6. Provide prevention strategies for future
7. Include organic/natural treatment alternatives
8. Consider the crop type and location for accuracy
9. If uncertain, suggest consulting local agricultural extension officer
10. Provide step-by-step treatment protocol

Be specific, practical, and prioritize farmer safety and crop health.`;

    const messages = [
      { role: 'system', content: context },
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: symptoms ? `Please analyze this plant image for diseases. Additional symptoms reported: ${symptoms}` : 'Please analyze this plant image for any diseases or health issues.'
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:image/jpeg;base64,${imageBase64}`
            }
          }
        ]
      }
    ];

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${lovableApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: messages,
        max_tokens: 800,
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Lovable AI error:', response.status, errorText);
      throw new Error(`AI API error: ${response.status}`);
    }

    const data = await response.json();
    const analysis = data.choices[0].message.content;

    // Parse the response to extract structured data
    const confidenceMatch = analysis.match(/confidence[:\s]*(\d+)%?/i);
    const severityMatch = analysis.match(/severity[:\s]*(low|medium|high|critical)/i);
    const diseaseMatch = analysis.match(/disease[:\s]*([^\n\r.]+)/i);

    const result = {
      analysis: analysis,
      detected_disease: diseaseMatch ? diseaseMatch[1].trim() : 'Analysis provided in text',
      confidence_score: confidenceMatch ? parseInt(confidenceMatch[1]) / 100 : 0.75,
      severity: severityMatch ? severityMatch[1].toLowerCase() : 'medium',
      timestamp: new Date().toISOString()
    };

    console.log('Disease detection completed:', result);

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in disease-detection function:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to analyze image',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});