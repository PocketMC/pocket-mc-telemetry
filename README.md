<div align="center">

# PocketMC Telemetry Dashboard

Public aggregate usage metrics, server activity and country-level visualizations for PocketMC.

[![Dashboard](https://img.shields.io/badge/Live-Dashboard-22c55e?style=flat-square)](https://pocketmc.github.io/pocket-mc-telemetry/)
[![Website](https://img.shields.io/badge/website-PocketMC-0284c7?style=flat-square)](https://pocketmc.github.io/pocket-mc-website/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-a855f7?style=flat-square)](LICENSE)

</div>

---

## Overview

PocketMC Telemetry is a responsive, read-only React dashboard for the PocketMC ecosystem. It displays aggregate statistics returned by the telemetry backend, with light/dark themes, automatic or manual refresh, and an interactive fullscreen world map. It is not a server administration console.

## Dashboard pages

| Page | Route | What it shows |
|---|---|---|
| Overview | `/` | Total installs, seven-day active/inactive users, countries reached, install versions and locations |
| Clients | `/clients/` | Open clients, users running servers, AFK clients, countries, active versions and locations |
| Servers | `/servers/` | Running servers, global uptime, cumulative creation/deletion counts and server fleet breakdown |
| Map | `/map/` | Fullscreen country-level map with zoom, pan and country tooltips |

Routes are relative to the deployed base path. The former standalone heatmap is replaced by the Map page; legacy hash routes are normalized by the app.

## Features

- Responsive layout with bottom navigation, persistent light/dark theme, and manual refresh.
- Country-level vector map using jsVectorMap, with green markers for open clients and theme-aware neutral markers for installed-only locations. Markers are visual; country regions provide interactive details.
- Automatic polling every 30 seconds by default, with a persisted auto-refresh preference.
- Last successful stats and update timestamp cached in local storage; errors retain previous data. Cached stats may be stale.
- Request locking prevents overlapping refreshes; per-proxy fetches use a timeout.
- Service worker and web app manifest support the installable PWA experience. Cached assets do not imply live data is available offline.

## Architecture

```mermaid
flowchart LR
    API[Telemetry stats endpoint] --> S[telemetryApi service]
    S --> H[useTelemetry hook]
    H --> A[React App and router]
    H <--> C[Local storage cache]
    A --> P[Overview / Clients / Servers / Map]
    SW[Service worker] -.-> A
```

The API layer currently configures one telemetry proxy. It can aggregate multiple responses: persistent totals come from the first successful response, activity-window fields use the first available value, and live counts/distributions are summed across successful proxies. Adding overlapping proxies can double-count sessions; this is not a cross-proxy deduplication mechanism.

## Project structure

```text
pocket-mc-telemetry/
├── src/
│   ├── App.tsx                   # Router, theme and dashboard layout
│   ├── main.tsx                  # React entry point and base path
│   ├── components/               # Cards, navigation, fleet table, world map
│   ├── pages/                    # Overview, Clients, Servers, Map
│   ├── hooks/useTelemetry.ts     # Refresh, cache and loading state
│   ├── services/telemetryApi.ts  # Fetching and aggregation
│   ├── types/telemetry.ts        # API data types
│   ├── utils/countryFlags.ts
│   ├── registerServiceWorker.ts
│   └── style.css
├── public/
│   ├── 404.html                  # Static hosting route fallback
│   ├── manifest.json
│   ├── sw.js
│   └── vendor/                   # Local vector-map assets
├── .github/workflows/deploy.yml
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Development

The dashboard uses React 19, TypeScript, React Router, Vite and jsVectorMap. Use Node.js 20 (as in CI) with npm.

```bash
git clone https://github.com/PocketMC/pocket-mc-telemetry.git
cd pocket-mc-telemetry
npm ci
npm run dev
```

Open the local URL printed by Vite.

```bash
npm run build    # TypeScript check and production build into dist/
npm run preview  # Serve the production build locally
```

Do not open source HTML with `file://`; routing, network requests and service workers require a web server.

## Configuration

- [src/services/telemetryApi.ts](src/services/telemetryApi.ts): proxy endpoint list, response aggregation and fetch timeout.
- [src/hooks/useTelemetry.ts](src/hooks/useTelemetry.ts): polling and cached data behavior.
- [src/App.tsx](src/App.tsx): refresh interval (currently 30 seconds).
- [vite.config.ts](vite.config.ts): deployment base path via `BASE_PATH`.

## Deployment

[GitHub Actions](.github/workflows/deploy.yml) installs dependencies with `npm ci`, builds the application, uploads `dist/` as a Pages artifact and deploys to GitHub Pages. The workflow responds to pushes to main/master and manual dispatch.

For other static hosts use `npm run build`, publish `dist/`, set the appropriate base path and configure SPA routing fallback.

## Data and privacy

This frontend consumes aggregate metrics. Country markers represent geographic approximations, not individual devices or precise locations. Installation totals are not necessarily unique people; active users and open clients are distinct metrics. The backend processes client/machine identifiers to support installation and session tracking, so aggregate public display should not be interpreted as a guarantee of zero identifier processing. See PocketMC's [privacy policy](https://pocketmc.github.io/pocket-mc-website/privacy/) for product-level disclosures.

## License

[MIT](LICENSE).
