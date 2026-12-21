# Salasar Ekaanta — Interactive 3D Architectural Experience

Fullscreen interactive real estate presentation microsite for **Salasar Ekaanta** (by **Salasar Group & Maxus Realty**, Opp. Traffic Garden, Kanakia, Mira Road East), visualized by **Dhaworld Studio**.

## Features

- **Fullscreen Entry Gate & 3-Scene Cinematic Intro** with graceful fallback when browser fullscreen is unavailable.
- **Interactive 35-Storey 3D Tower Stage (Three.js)**:
  - Custom architectural massing featuring the 3-level chamfered retail plaza, podium Aqua pool deck, twin splayed wings, central glazed spine, and octagonal crown cupola.
  - **Daylight / Golden Hour** dynamic sky dome and warm interior window glow transitions.
  - Camera presets (`Tower`, `Podium`, `Sky Club`, `Aerial`) and raycast floor hover & click inspection across all 35 levels.
  - Offline-safe Web Audio API ambient soundscape toggle.
- **8-Icon Floating Glassmorphic Dock**:
  1. **Home**: Reset 3D stage & close panels.
  2. **Overview (`Grham Śānte Nivāsa`)**: Tower specifications, 40-year partnership story, and all 11 Sanskrit-named sanctuaries (`Aqua` through `Drstih`).
  3. **Exterior & Terrace**: Category-filterable lightbox & grid gallery (`16` renders).
  4. **Sky Club**: Top-floor indoor amenities showcase (`10` renders).
  5. **Interiors**: Tabbed `2 BHK` (`8` renders) & `3 BHK` (`9` renders) gallery with room filter chips.
  6. **Floor Plans (`Nivāsa`)**: Zoomable/pannable `2 BHK (500+ sq.ft.*)` and `3 BHK (825+ sq.ft.*)` plans paired with interactive room-dimension schedules.
  7. **360° & Connectivity (`Drstih`)**: Interactive Three.js panoramic horizon viewer + Kanakia Mira Road (East) connectivity map.
  8. **Brochure & Enquiry**: Embedded PDF preview & download (`EKAANTA brochure FF.pdf`), direct sales phone links, and site-visit reservation pass.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Deployment

```bash
npm run build
```

Configured for zero-config deployment on **Vercel** (`vercel.json`) with Vite (`dist/` output).
