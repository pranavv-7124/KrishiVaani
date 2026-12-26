# KrishiVaani

**Ask your field what it needs today.** [Open the app](https://krishi-vaani-drab.vercel.app)

A farm companion for Indian farmers. Tell it the crop and the day you sowed it, and every morning it says what to do and why, worked out from your own field's weather. In English, Hindi, Marathi, Gujarati, Punjabi and Telugu, with or without a signal.

![The Today screen: a living field under a sun arc coloured by spraying conditions](docs/today.jpg)

Chatbots wait for a question. KrishiVaani starts with the answer: water today, hold the spray until 5 pm, look under the lower leaves this morning.

## The field on the screen is yours

The scene is drawn from data. The plants are your crop at its real age. The soil has your soil's colour and darkens when it is wet. The leaves sway with the wind speed, and the light follows sunrise and sunset where you are.

The sun is also a control. Drag it along its arc to see any hour of the day, with green, yellow and white marking when it is safe to spray.

![The same field at six in the evening](docs/evening.jpg)

## What it does

| | |
|---|---|
| **Daily plan** | Watering, spraying hours, disease weather, storms, heat and frost, and the season's next job, most urgent first, each with its reason |
| **Leaf doctor** | Photograph a sick leaf of any of eleven crops. A 3.9 MB model checks it inside the browser, shows where it looked and how sure it is. The photo stays on the phone |
| **Vaani** | Ask by voice or text and hear the answer. Works offline from a built-in handbook, and with Gemini when a key is set |
| **Your field from space** | Greenness from the newest Sentinel-2 passes, which corner is weakest, and what changed since the last clear picture |
| **Market** | What reaches your pocket from each mandi after transport, loading and fees, next to the support price, with a price trend that builds up as you use it |
| **Crop damage claim** | A 72-hour clock, photos stamped with time and place, and a filled-in letter for the insurer |
| **Schemes** | Three questions, then what fits you, what it gives and which papers to carry |
| **Fields** | Season calendar you can put in your phone, cost book, break-even price and a season report to print |
| **Animals** | Danger signs that need a vet today, vaccine dates and calving dates |
| **Morning alert** | One notification a day, only when a field needs something |
| **Calculators** | Fertiliser in bags, adjusted to your soil health card, dose per spray tank, and land units including the regional bighas |

<p>
  <img src="docs/phone-today-hi.jpg" width="31%" alt="Today screen in Hindi" />
  <img src="docs/phone-leaf.jpg" width="31%" alt="Leaf doctor finding late blight on a potato leaf" />
  <img src="docs/phone-ask-hi.jpg" width="31%" alt="Vaani answering a fertiliser question in Hindi" />
</p>

<p>
  <img src="docs/phone-space.jpg" width="31%" alt="Greenness map of a field from satellite, with the south-west corner marked as weaker" />
  <img src="docs/phone-claim.jpg" width="31%" alt="Crop damage claim with a 72-hour clock" />
  <img src="docs/phone-today-te.jpg" width="31%" alt="Today screen in Telugu" />
</p>

![Market: comparing what two mandis pay after costs](docs/market.jpg)

<sub>Screenshots use the sample farm with simulated weather and satellite values. Leaf photo: PlantVillage dataset.</sub>

## How the advice is worked out

- **Water:** a daily soil balance after FAO-56. Crop coefficient by age, reference evapotranspiration from the forecast, rain, soil type and root depth.
- **Spraying:** each hour is rated on wind, gusts, temperature, humidity, daylight and rain in the next six hours.
- **Late blight:** the Hutton criteria, two damp nights in a row above 10°C. Similar humidity and temperature rules cover rust, blast, downy mildew and leaf spots.
- **Leaf doctor:** eleven crops. On tomato, potato, maize, chilli, grapes and apple it was right on 75% of 177 field photos it had never seen, and 97% of lab photos. Rice, wheat, cotton, soybean and sugarcane are newer and tested only on photos like the ones they learned from, so the app never calls those answers "very likely". [How it was measured](ml/README.md).
- **Prices and schemes:** Government of India releases, with links, checked in December 2026.

It names no pesticide doses, never suggests antibiotics or banned products, and says so when it does not know.

## Built with

React 19, TypeScript and Vite. Canvas 2D for the field, the View Transitions API for movement between screens, ONNX Runtime Web for the leaf model, Open-Meteo for weather, Sentinel-2 images read straight from the open archive on AWS, and small serverless functions for Gemini and Agmarknet. No component library. Records stay on the device, with backup and restore.

Four more parts are built and tested, and switch on when a free Supabase project is connected: sign-in by email code to use the same fields on two phones, a map of disease sightings near you, machine hire between neighbours, and shared price history. Row-level security keeps each farmer's records private, sightings are rounded to about 5 km, and no names are stored with them.

The first screen loads about 130 KB of compressed JavaScript. The leaf model and its engine download once, the first time Leaf doctor is used.

## Run it

Needs Node.js 22 or newer. On Windows, double-click `Start.cmd`. Or:

```sh
npm install
npm run dev
```

AI answers, live mandi prices and the shared parts need free keys; everything else works without them. `.env.example` lists each one and where to get it. `npm test` runs the checks. The project deploys to Vercel as it is.

## Please note

KrishiVaani helps with decisions. It does not replace an agriculture officer. The Kisan Call Centre answers free on 1800-180-1551.

## Author

**Pranav Kalbhor** · [GitHub](https://github.com/pranavv-7124) · [LinkedIn](https://www.linkedin.com/in/pranavkalbhor-7124-)
