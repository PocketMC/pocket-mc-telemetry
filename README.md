<div align="center">

<img src="public/icon-192.png" alt="PocketMC logo" width="96" height="96" />

# PocketMC Telemetry

**Explore the PocketMC ecosystem through live, aggregate usage statistics.**

A responsive, installable dashboard for installations, active clients, Minecraft server activity and worldwide adoption.

[![Live Dashboard](https://img.shields.io/badge/Live-Dashboard-22c55e?style=flat-square)](https://pocketmc.github.io/pocket-mc-telemetry/)
[![Deploy](https://github.com/PocketMC/pocket-mc-telemetry/actions/workflows/deploy.yml/badge.svg)](https://github.com/PocketMC/pocket-mc-telemetry/actions/workflows/deploy.yml)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![MIT License](https://img.shields.io/badge/License-MIT-a855f7?style=flat-square)](LICENSE)

[**Open dashboard**](https://pocketmc.github.io/pocket-mc-telemetry/) · [PocketMC website](https://pocketmc.github.io/pocket-mc-website/) · [Windows client](https://github.com/PocketMC/pocket-mc-windows)

</div>

## Dashboard

PocketMC Telemetry is the public, read-only analytics frontend for PocketMC. It presents aggregate data from the telemetry backend without providing server administration or remote control.

| View | What you can explore |
| --- | --- |
| [Installs](https://pocketmc.github.io/pocket-mc-telemetry/) | Total installations, seven-day active and inactive users, countries reached, version and country distributions |
| [Clients](https://pocketmc.github.io/pocket-mc-telemetry/clients) | Open clients, online users, estimated AFK clients, active countries, client versions and locations |
| [Servers](https://pocketmc.github.io/pocket-mc-telemetry/servers) | Running servers, cumulative uptime, servers created/deleted and engine distribution |
| [Map](https://pocketmc.github.io/pocket-mc-telemetry/map) | Interactive fullscreen world map with country-level installation and open-client counts |

## Features

- **Live telemetry:** fetch on startup, poll every 30 seconds by default, or refresh manually from the navigation dock.
- **Responsive interface:** floating header and bottom navigation, mobile-friendly cards and server engine rows with logos, counts and percentages.
- **Light and OLED dark modes:** initial system-theme detection, persistent theme selection, and theme-aware browser metadata and safe-area layout.
- **Server engine analytics:** breakdowns for reported engines, with recognizable logos for Fabric, Paper, NeoForge, Forge, Spigot, Purpur, PocketMine, Bedrock and Vanilla.
- **Interactive world map:** zoom, pan and select countries for aggregate statistics. Green markers indicate open clients; neutral markers indicate installed-only locations.
- **Progressive Web App (PWA):** standalone installation on supported devices, Home Screen icons, app shortcuts where supported, and cached application assets.
- **Resilient refresh:** request locking, proxy timeouts and persistence of the last successful telemetry response.

## Install as a web app

Open the [live dashboard](https://pocketmc.github.io/pocket-mc-telemetry/) in a supported browser.

| Platform | Installation |
| --- | --- |
| iPhone / iPad | Safari → Share → Add to Home Screen → enable Open as Web App (when offered) → Add |
| Android | Browser menu → Install app or Add to Home screen (depending on browser) |
| Desktop | Use the browser's install option where available |

The PWA uses the [web app manifest](public/manifest.json), platform-specific icon assets and a [service worker](public/sw.js). Cached assets and the last successful response help with repeat visits and offline launches; **cached statistics are not live**.

If an existing installation retains an outdated icon, reopen the dashboard online and try removing and reinstalling the web app. Icon selection, browser chrome tinting and installation options depend on the OS and browser. The latest iOS icon and theme adjustments are not a guarantee of identical behavior on every device.

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, TypeScript, CSS, Lucide icons |
| Routing | React Router |
| Build | Vite |
| Visualization | jsVectorMap |
| Data | Telemetry HTTP API, local storage |
| PWA | Web App Manifest, Service Worker, Cache Storage |
| Hosting | GitHub Pages, GitHub Actions |

## Architecture

```mermaid
flowchart LR
    API["Telemetry proxy API"] --> S["telemetryApi service"]
    S --> H["useTelemetry hook"]
    H <--> C["Local storage"]
    H --> A["React app / router"]
    A --> P["Installs / Clients / Servers / Map"]
    SW["Service worker / Cache Storage"] -.-> A
    SW -.-> API
```

The frontend currently configures one telemetry proxy. The aggregation layer also supports multiple proxy responses: persistent totals come from the first successful response, activity-window fields use the first available value, and live counts and distributions are summed.

Overlapping proxies can double-count sessions; this is not a deduplication mechanism. The frontend is also configured to send a best-effort request to the PocketMC Discord welcome bot health endpoint during refresh.

### Understanding the metrics

- Installation totals are not necessarily unique people.
- Seven-day active users are distinct from currently open clients. The Installs page uses the greater of reported seven-day active users and open clients, falling back to open clients when the seven-day value is absent.
- AFK clients are estimated as open clients minus online users, bounded at zero.
- Engine percentages are calculated from the reported server engine distribution, which may not equal the running-server total.
- Country markers represent country-level geographic approximations, not exact device locations.

## Local development

Use Node.js 20 (matching CI) and npm.

```bash
git clone https://github.com/PocketMC/pocket-mc-telemetry.git
cd pocket-mc-telemetry
npm ci
npm run dev
```

Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Serve the built application locally |

Use a web server rather than opening the HTML via `file://`. Service workers require a secure context (HTTPS or localhost).

### Configuration

| File | Responsibility |
| --- | --- |
| [src/services/telemetryApi.ts](src/services/telemetryApi.ts) | Proxy endpoints, request timeouts and aggregation |
| [src/hooks/useTelemetry.ts](src/hooks/useTelemetry.ts) | Polling, cached statistics and refresh state |
| [src/App.tsx](src/App.tsx) | Routing, theme selection and polling interval |
| [src/style.css](src/style.css) | Responsive layout, theme tokens and safe-area styling |
| [index.html](index.html) | Initial theme and web app metadata |
| [public/manifest.json](public/manifest.json) | App identity, scope, icons and shortcuts |
| [public/sw.js](public/sw.js) | Offline shell, request caching and cache version |
| [vite.config.ts](vite.config.ts) | Build configuration and deployment base path |

The client currently requires no local environment file to use the configured public API.

## Project structure

```text
pocket-mc-telemetry/
├── .github/workflows/deploy.yml
├── public/
│   ├── flavors/                   # Server engine logos
│   ├── vendor/                    # Local vector-map assets
│   ├── 404.html                   # GitHub Pages SPA fallback
│   ├── manifest.json
│   ├── sw.js
│   └── icon assets
├── src/
│   ├── components/                # Cards, navigation and map
│   ├── pages/                     # Installs, Clients, Servers, Map
│   ├── hooks/useTelemetry.ts
│   ├── services/telemetryApi.ts
│   ├── types/telemetry.ts
│   ├── utils/countryFlags.ts
│   ├── App.tsx
│   ├── main.tsx
│   ├── registerServiceWorker.ts
│   └── style.css
├── index.html
├── package.json
└── vite.config.ts
```

## Deployment

[GitHub Actions](.github/workflows/deploy.yml) installs dependencies, builds with the Pages base path, uploads `dist/` and deploys to GitHub Pages on pushes to `main` or `master`, or by manual workflow dispatch.

To deploy on another static host, run `npm run build`, publish `dist/`, set `BASE_PATH` appropriately and configure an SPA fallback for deep links. Legacy hash routes are normalized by the app.

When changing cached PWA assets, review the cache version and precache paths in `public/sw.js`.

## Privacy

The public dashboard displays aggregate statistics. The backend processes client/machine identifiers for installation and session tracking, so aggregate presentation does not imply that no identifiers are processed. See the [PocketMC privacy policy](https://pocketmc.github.io/privacy/) and [terms of service](https://pocketmc.github.io/terms/) for product-level disclosures.

## Contributing

Bug reports, documentation improvements and pull requests are welcome.

1. Fork the repository and create a feature branch.
2. Install dependencies with `npm ci`.
3. Make focused changes and run `npm run build`.
4. For UI changes, check light/dark themes, narrow mobile layouts and desktop views. For PWA changes, also test installation, refresh and offline behavior on supported devices.
5. Open a pull request describing the change and how it was verified.

[Report an issue](https://github.com/PocketMC/pocket-mc-telemetry/issues) · [Open a pull request](https://github.com/PocketMC/pocket-mc-telemetry/pulls)

## License

Released under the [MIT License](LICENSE).

---

<div align="center">

Part of the [PocketMC](https://github.com/PocketMC) ecosystem.

</div>
