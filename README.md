# 🌾 KrishiVaani

**AI-based farmer query support and advisory system.** Farmers can ask questions by text, voice or image and get farming guidance.

## Features

- **AI farming assistant:** chat about crops, weather, diseases and government schemes
- **Voice input:** speech recognition in supported browsers
- **Crop disease detection:** upload a plant photo, with optional symptoms, for AI analysis
- **Weather:** local forecast based on your location
- **Languages:** language selector backed by Google Translate, including several Indian languages
- **Crop management and history:** track your crops and revisit conversations
- **Government schemes and agriculture officer contacts**
- **Marketplace (in progress):** the interface exists; its database tables are not in the included migrations
- **Subscription page (demo)**

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React, TypeScript, Vite, Tailwind CSS, shadcn/ui |
| Backend | Supabase (authentication, database with row-level security, Edge Functions) |
| AI | Gemini 2.5 Flash through the Lovable AI gateway |
| Weather and location | Open-Meteo, OpenStreetMap Nominatim |

## Getting started

Requires Node.js and npm.

```sh
git clone https://github.com/pranavv-7124/KrishiVaani.git
cd KrishiVaani
npm install
cp .env.example .env   # fill in your Supabase values
npm run dev
```

The app runs at `http://localhost:8080`.

The main Supabase client in `src/integrations/supabase/client.ts` has its project URL and publishable key set in the file. To use your own Supabase project, update that file, the function URLs in the chat components, apply `supabase/migrations`, deploy `supabase/functions`, and set the `LOVABLE_API_KEY` function secret.

## Project structure

```
src/                  React app (pages, components, hooks, contexts)
supabase/functions/   ai-agricultural-assistant, disease-detection
supabase/migrations/  Database schema and security policies
```

## Disclaimer

AI-generated advice can be wrong. Confirm treatments and chemical dosages with a local agriculture officer.

## Author

**Pranav Kalbhor** · [GitHub](https://github.com/pranavv-7124) · [LinkedIn](https://www.linkedin.com/in/pranavkalbhor-7124-)
