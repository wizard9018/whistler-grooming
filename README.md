# Whistler Blackcomb Groomed Runs (Mobile Web App)

A mobile-first web app for viewing **Whistler Blackcomb's daily groomed runs** and **live lift status** on an interactive illustrated trail map and list view.

## Features

- **Illustrated Trail Map View**: Interactive pan/zoom Whistler Blackcomb panoramic trail map with grooming zone bubbles (showing only zones with groomed runs) and live lift status pins (open / scheduled / hold / closed).
- **Groomed Runs Only**: Focused strictly on today's groomed runs (`全部压雪` / `今日新增`), filterable by mountain (`Whistler` / `Blackcomb`), difficulty (`绿道` / `蓝道` / `黑道`), search keyword, and personal favorites.
- **Live Data + Offline Fallback**: Zero-dependency Node.js server proxying live grooming & lift status with in-memory caching and a local snapshot fallback.
- **PWA-ready Mobile UX**: Designed for phones (`viewport-fit=cover`, `manifest.json`, persistent `localStorage` favorites).

## Quick Start

Requires **Node.js 18+** (uses built-in `fetch`, zero npm dependencies).

```bash
npm start
```

Open `http://localhost:3456` (or `http://<your-LAN-IP>:3456` on your phone on the same Wi-Fi).
