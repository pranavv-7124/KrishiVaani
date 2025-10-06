import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Government agricultural databases and resources (free)
const governmentResources = {
  india: {
    schemes: "https://pmkisan.gov.in/, https://mkisan.gov.in/",
    weather: "https://imd.gov.in/",
    crops: "https://agricoop.nic.in/",
    market: "https://agmarknet.gov.in/"
  },
  general: {
    fao: "http://www.fao.org/",
    usda: "https://www.usda.gov/",
    worldBank: "https://data.worldbank.org/topic/agriculture-and-rural-development"
  }
};

// Comprehensive agricultural knowledge base
const agriculturalKnowledge = {
  crops: {
    rice: { 
      seasons: ["Kharif (Jun-Oct)", "Rabi (Nov-Mar)"], 
      soil: "Clay loam with pH 5.5-7.0", 
      water: "High (1200-1500mm)", 
      spacing: "20x15 cm",
      fertilizers: "NPK 120:60:40 kg/ha",
      diseases: ["Blast", "Brown spot", "Bacterial blight", "Sheath blight", "Stem borer"],
      varieties: ["Pusa Basmati 1121", "IR-36", "Pusa 44", "Swarna"],
      yield: "50-60 quintals/ha"
    },
    wheat: { 
      seasons: ["Rabi (Nov-Mar)"], 
      soil: "Well-drained loam pH 6.5-7.5", 
      water: "Medium (450-650mm)",
      spacing: "20 cm rows",
      fertilizers: "NPK 120:60:40 kg/ha",
      diseases: ["Leaf rust", "Stem rust", "Yellow rust", "Loose smut", "Powdery mildew"],
      varieties: ["HD 2967", "PBW 343", "DBW 17", "Lok 1"],
      yield: "40-50 quintals/ha"
    },
    cotton: { 
      seasons: ["Kharif (May-Oct)"], 
      soil: "Black cotton soil pH 6.5-8.0", 
      water: "Medium (600-1200mm)",
      spacing: "90x60 cm",
      fertilizers: "NPK 120:60:60 kg/ha",
      diseases: ["Bollworm", "Whitefly", "Jassids", "Fusarium wilt", "Leaf curl virus"],
      varieties: ["Bt cotton varieties", "Suraj", "RCH-2"],
      yield: "20-25 quintals/ha"
    },
    sugarcane: { 
      seasons: ["Year-round"], 
      soil: "Deep fertile soil pH 6.5-7.5", 
      water: "High (1500-2500mm)",
      spacing: "90 cm rows",
      fertilizers: "NPK 150:75:75 kg/ha",
      diseases: ["Red rot", "Smut", "Wilt", "Grassy shoot"],
      varieties: ["Co 0238", "CoC 671", "Co 86032"],
      yield: "700-900 quintals/ha"
    },
    maize: { 
      seasons: ["Kharif (Jun-Sep)", "Rabi (Nov-Feb)"], 
      soil: "Well-drained fertile loam pH 5.5-7.5", 
      water: "Medium (500-800mm)",
      spacing: "60x20 cm",
      fertilizers: "NPK 120:60:40 kg/ha",
      diseases: ["Stem borer", "Maydis leaf blight", "Common rust"],
      varieties: ["DHM 117", "Pusa Vivek QPM 9", "NK 30"],
      yield: "60-70 quintals/ha"
    },
    tomato: {
      seasons: ["Kharif", "Rabi", "Summer"],
      soil: "Well-drained sandy loam pH 6.0-7.0",
      water: "Medium (600-800mm)",
      spacing: "75x60 cm",
      fertilizers: "NPK 100:75:50 kg/ha",
      diseases: ["Early blight", "Late blight", "Leaf curl", "Bacterial wilt"],
      varieties: ["Pusa Ruby", "Pusa Gaurav", "Arka Vikas"],
      yield: "400-500 quintals/ha"
    },
    potato: {
      seasons: ["Rabi (Oct-Jan)"],
      soil: "Sandy loam pH 5.5-6.5",
      water: "Medium (500-700mm)",
      spacing: "60x20 cm",
      fertilizers: "NPK 120:80:100 kg/ha",
      diseases: ["Late blight", "Early blight", "Bacterial wilt"],
      varieties: ["Kufri Giriraj", "Kufri Pukhraj", "Kufri Jyoti"],
      yield: "250-300 quintals/ha"
    },
    onion: {
      seasons: ["Kharif (Jun-Sep)", "Rabi (Nov-Mar)"],
      soil: "Well-drained loam pH 6.0-7.0",
      water: "Medium (600-800mm)",
      spacing: "15x10 cm",
      fertilizers: "NPK 100:50:50 kg/ha",
      diseases: ["Purple blotch", "Stemphylium blight", "Basal rot"],
      varieties: ["Pusa Red", "Pusa Ratnar", "Agrifound Dark Red"],
      yield: "250-300 quintals/ha"
    },
    chilli: {
      seasons: ["Kharif", "Rabi"],
      soil: "Well-drained loam pH 6.5-7.5",
      water: "Medium (600-1000mm)",
      spacing: "60x45 cm",
      fertilizers: "NPK 100:50:50 kg/ha",
      diseases: ["Leaf curl", "Die-back", "Anthracnose", "Thrips"],
      varieties: ["Pusa Jwala", "Pusa Sadabahar", "Arka Lohit"],
      yield: "100-120 quintals/ha"
    }
  },
  diseases: {
    fungal: { 
      symptoms: "Circular spots with concentric rings, white powdery growth, wilting, mold on leaves and stems",
      treatment: "Mancozeb (2.5g/L), Carbendazim (1g/L), Copper oxychloride (3g/L), Propiconazole (0.1%)",
      prevention: "Crop rotation with non-host crops, proper spacing for air circulation, avoid overhead irrigation, use resistant varieties, remove crop residues",
      examples: ["Rice blast", "Wheat rust", "Late blight", "Powdery mildew"]
    },
    bacterial: { 
      symptoms: "Water-soaked lesions with yellow halos, bacterial ooze, wilting despite adequate moisture, vascular browning",
      treatment: "Streptocycline (0.5g/L) + Copper oxychloride (2g/L), Bactericides, Remove infected plants immediately",
      prevention: "Use certified disease-free seeds, maintain field sanitation, avoid injuries to plants, proper drainage, crop rotation",
      examples: ["Bacterial blight", "Bacterial wilt", "Soft rot"]
    },
    viral: { 
      symptoms: "Mosaic patterns, leaf curling and crinkling, yellowing, stunted growth, reduced flowering and fruiting",
      treatment: "No direct cure - control vector insects with Imidacloprid (0.3ml/L), Thiamethoxam (0.3g/L), remove infected plants",
      prevention: "Use virus-free planting material, control aphids/whiteflies/thrips with yellow sticky traps, rogue out infected plants early, use resistant varieties",
      examples: ["Leaf curl virus", "Mosaic virus", "Yellow vein mosaic"]
    },
    pest: { 
      symptoms: "Holes in leaves and fruits, visible insects or larvae, bore holes in stems, frass (insect excrement), wilting, stunted growth",
      treatment: "Emamectin benzoate (0.5g/L), Chlorantraniliprole (0.4ml/L), Neem oil (3ml/L), pheromone traps, biological control with Trichogramma",
      prevention: "Integrated Pest Management (IPM), crop rotation, intercropping, field sanitation, encourage beneficial insects, use light traps",
      examples: ["Bollworm", "Stem borer", "Aphids", "Whitefly", "Thrips"]
    }
  },
  weather: {
    temperature: { 
      optimal: "20-30°C for most crops, 15-25°C for wheat, 25-35°C for cotton",
      effects: "Affects germination, growth rate, flowering time, fruit set, respiration rate. High temp causes heat stress, low temp causes chilling injury"
    },
    rainfall: { 
      optimal: "600-1200mm annually for most crops, varies by crop type",
      effects: "Excess rain causes waterlogging, leaching, fungal diseases. Deficit causes drought stress, poor germination, reduced yield"
    },
    humidity: { 
      optimal: "50-70% for most crops",
      effects: "High humidity promotes fungal/bacterial diseases. Low humidity causes water stress, affects pollination, increases transpiration"
    }
  },
  fertilizers: {
    nitrogen: {
      role: "Promotes vegetative growth, leaf development, protein synthesis",
      deficiency: "Yellowing of older leaves, stunted growth, reduced tillering",
      sources: "Urea (46% N), Ammonium sulfate (21% N), DAP (18% N)"
    },
    phosphorus: {
      role: "Root development, flowering, fruiting, energy transfer",
      deficiency: "Purple leaves, delayed maturity, poor root system",
      sources: "Single Super Phosphate (16% P2O5), DAP (46% P2O5)"
    },
    potassium: {
      role: "Disease resistance, water regulation, starch formation",
      deficiency: "Scorching of leaf margins, weak stems, lodging",
      sources: "Muriate of Potash (60% K2O), Sulphate of Potash (50% K2O)"
    }
  },
  soilManagement: {
    testing: "Get soil tested every 2-3 years for pH, NPK, organic carbon, micronutrients",
    organic: "Apply 5-10 tons/ha FYM or compost, green manuring with dhaincha/sunhemp",
    drainage: "Ensure proper drainage to prevent waterlogging, create raised beds in heavy soils",
    mulching: "Use crop residues or plastic mulch to conserve moisture, suppress weeds",
    rotation: "Rotate crops - Legumes fix nitrogen, deep-rooted crops break hardpan"
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { question, userProfile, cropData, weatherData, category } = await req.json();
    
    console.log('Received request:', { question, category, userProfile });

    // Build context based on user data
    let context = `You are an expert agricultural AI assistant with access to government databases and comprehensive farming knowledge.

User Profile:
- Location: ${userProfile?.location || 'Not specified'}
- Farming Experience: ${userProfile?.farming_experience || 'Not specified'}
- Farm Size: ${userProfile?.farm_size || 'Not specified'}
- Primary Crops: ${userProfile?.primary_crops?.join(', ') || 'Not specified'}
- Farming Type: ${userProfile?.farming_type || 'Not specified'}
- Soil Type: ${userProfile?.soil_type || 'Not specified'}

Current Weather: ${weatherData ? `Temperature: ${weatherData.temperature}°C, Humidity: ${weatherData.humidity}%, Condition: ${weatherData.condition}` : 'Not available'}

Agricultural Knowledge Base:
${JSON.stringify(agriculturalKnowledge, null, 2)}

Government Resources Available:
${JSON.stringify(governmentResources, null, 2)}

Current Crops: ${cropData ? JSON.stringify(cropData, null, 2) : 'No crops registered'}

Instructions:
1. Keep responses SHORT and CONCISE (2-4 sentences max for simple questions)
2. Use bullet points for multiple recommendations
3. Be direct and actionable - avoid long explanations
4. Reference government schemes only when directly relevant
5. Consider user's location, crops, and current weather
6. Provide immediate, practical steps the farmer can take
7. Use simple language without unnecessary technical details
8. For complex topics, break into short sections with clear headings

CRITICAL: Keep your response brief and easy to read quickly on mobile devices.

Answer in a conversational, helpful tone while being scientifically accurate.`;

    console.log('Sending request to Lovable AI gateway for question:', question.substring(0, 100));

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: context },
          { role: 'user', content: question }
        ]
      }),
    });

    console.log('AI gateway response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: 'Rate limit exceeded, please try again later.' }), {
          status: 429,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: 'Payment required, please add funds to your Lovable AI workspace.' }), {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      console.error('AI gateway error:', response.status, errorText);
      throw new Error(`AI gateway error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('AI data received, choices:', data.choices?.length);
    let aiResponse = data.choices?.[0]?.message?.content || '';
    
    // Remove asterisks used for markdown formatting to make responses cleaner
    aiResponse = aiResponse.replace(/\*\*/g, '').replace(/\*/g, '');

    // Calculate confidence score based on category and content
    let confidenceScore = 0.8;
    if (category === 'disease' && cropData) confidenceScore = 0.9;
    if (category === 'weather' && weatherData) confidenceScore = 0.95;
    if (category === 'government_schemes') confidenceScore = 0.85;

    console.log('AI Response generated successfully');

    return new Response(JSON.stringify({ 
      response: aiResponse,
      category: category || 'general',
      confidence_score: confidenceScore,
      sources: ['Agricultural Knowledge Base', 'Government Databases', 'Scientific Literature']
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in ai-agricultural-assistant function:', error);
    return new Response(JSON.stringify({ 
      error: 'Failed to generate response',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});