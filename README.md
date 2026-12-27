# Vizag Aqua

A **100% backend-free, local-first** civic-tech water services, conservation, community, and booking platform for **Visakhapatnam, Andhra Pradesh** — redesigned with a **2026 liquid-glass consumer UI** across both the **GitHub Pages Progressive Web App** and the **Native Kotlin Android App (APK)**.

Live site: [https://saipogiri.github.io/vizag-aqua/](https://saipogiri.github.io/vizag-aqua/)

> **Local-First Demo Notice:** No backend server, cloud database, or paid API keys are used. All bookings, reports, community posts, learning progress, supplier updates, and admin actions stay locally on your device (`IndexedDB` + `localStorage` on Web; `Room` + `DataStore` + `WorkManager` on Android). Sample records are clearly labeled and simulated actions are **not** real financial transactions or cross-device sync.

## Unified 5-Area Navigation

Both Web and Android organize every capability under 5 calm, mobile-first destinations:

- **Discover** (`home`) — Editorial liquid-glass bento home with live locality search, active locality status, personal Aqua activity, community highlights, featured local services, and active bookings.
- **Book** (`book`) — ₹15 RO hub self-pickup, ₹20–₹30 demand-priced home delivery cans, and 3,000L / 5,000L / 10,000L tankers with duplicate-submit guard and booking history.
- **Community** (`communities`) — Colony, Apartment, and Ward communities with posts, polls, shortage alerts, reactions, **Shared Tanker Contribution Calculator**, and local moderation.
- **Learn** (`awareness`) — Interactive **Aqua Awareness Hub** featuring 7 daily tips, 10 home water-saving guides, 7 Rainwater Harvesting topics with metric calculator (`Roof m² × Rainfall mm × Efficiency`) and bilingual SVG diagrams, 9 learning topics, 6 MCQs, 4 Myth-vs-Fact cards, 6 local-first challenges & badges, and 5 Vizag Knowledge articles.
- **My Aqua** (`profile`) — Bento quick-access hub to **Map (OpenStreetMap)**, **Water Intel**, **Suppliers**, **Reports**, **Alerts**, **Supplier Hub**, and **Admin Demo**, plus **English / Telugu** (`en`/`te`), **Light / Dark / System** themes, **Large Text**, and JSON backup/restore/reset.

A clean frosted footer at the bottom of the Web app hosts the **Local-First Demo Mode** notice and the direct **`Get App (.apk)`** download button (`./vizag-aqua.apk`).

## Design Tokens (V3 Liquid-Glass)

- **Deep Ocean Navy**: `#071B35`
- **Ocean Blue**: `#087CA7`
- **Aqua Cyan**: `#19C7D8`
- **Light Aqua**: `#E7F8FA`
- **White**: `#FFFFFF`
- **Soft Background**: `#F4FAFC`
- **Dark Text**: `#142D40`
- **Secondary Text**: `#637989`

Translucent frosted surfaces automatically fall back to clean solid surfaces where `backdrop-filter` is unavailable, and all transitions respect `prefers-reduced-motion`.

## Local-First Stack

| Layer | Web (GitHub Pages PWA) | Android (`android-kotlin/`) |
| :--- | :--- | :--- |
| UI | React 19 + TypeScript + Tailwind CSS v4 (Glass Primitives) | Kotlin + Jetpack Compose (Material 3 + Edge-to-Edge) |
| Structured Data | IndexedDB (`vizag_aqua_v2` & `vizag_aqua_awareness_v1`) | Room (SQLite + KSP) + DataStore awareness store |
| Preferences | `localStorage` (`light` / `dark` / `system`, `en` / `te`, Large Text) | Jetpack DataStore (`vizag_aqua_prefs_v2`) |
| Seed Datasets | `public/data/vizag_seed_v2.json` & `public/data/aqua_awareness_v1.json` | Mirrored identically in `app/src/main/assets/data/` |
| Offline / Background | `vite-plugin-pwa` Service Worker (precaches JSON, excludes `.apk`) | WorkManager |
| Maps | Leaflet + OpenStreetMap (no API key) | Offline coordinates list |
| Charts | Recharts | Compose summary metrics |

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Local-first system architecture, glass UI layer, and module map
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) — Cross-platform schema contract
- [`docs/LOCAL_STORAGE_MIGRATION.md`](docs/LOCAL_STORAGE_MIGRATION.md) — v1 → v2 migration, export/import, and reset rules
- [`docs/I18N_AND_ACCESSIBILITY.md`](docs/I18N_AND_ACCESSIBILITY.md) — English/Telugu, themes, glass fallbacks & accessibility standards
- [`docs/TESTING_AND_RELEASE.md`](docs/TESTING_AND_RELEASE.md) — QA checklist, GitHub Pages & APK release guide
- [`docs/SECURED_MIGRATION_GUIDE.md`](docs/SECURED_MIGRATION_GUIDE.md) — Optional future guide for cloud/secured infrastructure

## Local Development

```bash
npm install
npm run dev      # Starts Vite preview on http://0.0.0.0:3000
npm run lint     # TypeScript check + server syntax check
npm run build    # Static GitHub Pages bundle in dist/
```

## Android APK Build

1. Push to `main` (or run **Actions → Build Kotlin APK & Deploy GitHub Pages** on GitHub).
2. Enable **Settings → Pages → Source: GitHub Actions** once.
3. The workflow compiles `android-kotlin`, places `vizag-aqua.apk` inside `dist/`, and deploys GitHub Pages for direct download.