# Atmos Weather

**Every weather has a story.**

Atmos Weather is a lightweight, glassmorphic Windows desktop weather application built with React (JSX), Framer Motion, HTML5 Canvas, Open-Meteo real-time APIs, and Tauri 2. Every weather condition dynamically transforms the background, sky lighting, and layered environmental particles into a calm, living window onto the atmosphere outside.

---

## Features

- **Real-Time Weather Telemetry**: Powered directly by the Open-Meteo Forecast API and Open-Meteo Geocoding API (no API key required).
- **8 Cinematic Atmospheric Animation Scenes**:
  - **Sunny**: Rotating sunlight rays, glowing solar halo, and drifting warm light motes.
  - **Partly Cloudy**: Filtered solar glow with layered wind-driven canvas clouds.
  - **Cloudy**: Sculpted multi-depth overcast cloud layers.
  - **Rain**: Wind-slanted multi-layer raindrops, mist veil, and subtle rain-on-glass beads.
  - **Thunderstorm**: Heavy slanted rainfall, turbulent storm clouds, and intermittent lightning illumination.
  - **Snow**: Multi-depth gently swaying snowflakes with wind drift.
  - **Fog**: Luminous drifting fog banks and soft atmospheric depth haze.
  - **Night**: Deep midnight blue sky, crescent moon halo, twinkling starfield, and occasional shooting stars.
- **Weather Intelligence Engine**: Official WMO code classification with night override rules, precipitation/wind intensity scaling, and graceful handling of unknown or missing readings.
- **Location Management**: Automatic browser geolocation (with friendly permission-denied handling), live city search with debounced suggestions, reverse geocoding, favorites, recent locations, and default city persistence.
- **Personalization & Settings**: Celsius/Fahrenheit, wind units (`km/h`, `mph`, `m/s`, `knots`), Auto/Light/Dark themes, animation quality (`Low` / `Medium` / `High`), glass opacity, particle intensity, reduced-motion respect, compact widget mode, and always-on-top preference.
- **Windows Desktop Ready**: Includes Tauri 2 configuration (`src-tauri/`) with a 430 × 650 default window, 360 × 520 minimum bounds, least-privilege capabilities, strict CSP, and NSIS/MSI Windows installer packaging.

---

## Technology Stack

- **Frontend**: React 19 (JSX, ES6+), Vite, Tailwind CSS v4, Framer Motion, Lucide React
- **Animations**: HTML5 Canvas (`requestAnimationFrame`, DPR-aware, visibility paused) + GPU-composited CSS3
- **Weather Data**: [Open-Meteo Forecast API](https://open-meteo.com/) & Geocoding API
- **Reverse Geocoding**: BigDataCloud free client-side reverse-geocoding endpoint
- **Desktop Packaging**: Tauri 2 (Rust) targeting Windows (`.exe` NSIS & `.msi`)
- **Persistence**: `localStorage` for user settings, favorite cities, recent history, and default city

---

## Development

```bash
npm install
npm run dev
```

Run the unit tests for the Weather Intelligence Engine, unit conversions, null/zero handling, and API normalizer:

```bash
npx --yes tsx --test src/utils/weather.test.js
```

Build the production web bundle:

```bash
npm run build
```

---

## Building the Windows Desktop Installer (Tauri 2)

> Note: Building native Windows `.exe` / `.msi` installers requires Rust (`rustup`), the Windows build tools (Visual Studio C++ Build Tools + WebView2), and `@tauri-apps/cli`.

1. Install Tauri CLI & JS window API:
   ```bash
   npm install -D @tauri-apps/cli
   npm install @tauri-apps/api
   ```
2. Generate platform icon files (`.ico` and `.png`) from the included SVG mark:
   ```bash
   npx tauri icon src-tauri/icons/icon.svg
   ```
3. Launch desktop dev mode:
   ```bash
   npx tauri dev
   ```
4. Build the Windows production installers (NSIS `.exe` and `.msi`):
   ```bash
   npx tauri build
   ```
   Output installers are generated under `src-tauri/target/release/bundle/nsis/` and `src-tauri/target/release/bundle/msi/`.

---

## APIs & Privacy

- Forecast data: `https://api.open-meteo.com/v1/forecast`
- City search: `https://geocoding-api.open-meteo.com/v1/search`
- Reverse geocoding: `https://api.bigdatacloud.net/data/reverse-geocode-client`

All preferences and saved cities remain strictly on your device in `localStorage`. No accounts, tracking, or private API keys are required.

---

## Troubleshooting

- **Geolocation declined**: Click the Search icon (or press `Ctrl+K` / `/`) to choose any city manually. Atmos Weather remembers declined permissions and will not repeatedly prompt you.
- **Offline / timeout**: The app displays a clear connection alert with a **Retry** button and caches recent forecasts for 5 minutes.
- **Performance on older laptops**: Open **Settings → Animation** and set Animation Quality to **Low** or reduce Particle Intensity.
