# AquaV (formerly Vizag Aqua)

A **100% backend-free, local-first** civic-tech water services, conservation, community, and booking platform for **Visakhapatnam, Andhra Pradesh** — redesigned with a **2026 liquid-glass consumer UI** across both the **GitHub Pages Progressive Web App** and the **Native Kotlin Android App (APK)**.

Live site: [https://saipogiri.github.io/vizag-aqua/](https://saipogiri.github.io/vizag-aqua/)

> **Prototype · Local-First Preview:** No backend server, cloud database, or paid API keys are required. All bookings, reports, community posts, learning progress, supplier updates, and admin actions stay privately on your device (`IndexedDB` + `localStorage` on Web; `Room` + `DataStore` + `WorkManager` on Android). All prices shown are indicative and **may vary based on demand**, distance, slot, seasonal availability, GST, and partner rates. No online payments are charged in preview mode.

## Unified 5-Area Navigation

Both Web and Android organize every capability under 5 calm, mobile-first destinations:

- **Discover** (`home`) — Obsidian mesh-glass hero card, asymmetrical Bento grid, unified translucent metrics strip, compact neutral glass locality cards, **Crowd-Sourced Ward Status** quick-report bar (`Water Came` / `Dry Tap` / `Low Pressure` across 8 Vizag wards with live timestamps), and **GVMC Civic Fallback** card (`1800 425 0009` Dial-a-Tanker).
- **Book** (`book`) — Four-mode marketplace in obsidian liquid-glass: **Hub / Tankers** (flat **₹15** RO hub self-pickup — no individual home delivery — plus tankers & **4-digit Gate OTP + photo Delivery Proof**), **Subscriptions** (open to **all registered suppliers** to publish recurring plans for **Home & B2B** across **20L cans, bottled cases & 3k–20kL tankers** with schedule builder, one-tap **Pause / Skip Delivery**, **Can / Bottle Deposit Tracker**, and monthly **GST invoice summary**), **B2B Bulk Quote** (tiered quotes & contracts), and **Deliver / Sell** (onboarding for RO plants, tanker fleets & delivery partners).
- **Community** (`communities`) — Colony, Apartment, and Ward communities with posts, polls, shortage alerts, **Apartment Society & Watchman Mode** (**Sump / Tank Level Estimator** slider with `<25%` alert, **Monthly Tanker Ledger** with billed vs unbilled totals, vendor summaries & **CSV export**, and **2–3 neighbor Group / Split Tanker** card), plus local moderation.
- **Learn** (`awareness`) — Interactive **Aqua Awareness Hub** featuring 7 daily tips, 10 home water-saving guides, 7 Rainwater Harvesting topics with metric calculator (`Roof m² × Rainfall mm × Efficiency`) and bilingual SVG diagrams, 9 learning topics, 6 MCQs, 4 Myth-vs-Fact cards, 6 local-first challenges & badges, and 5 Vizag Knowledge articles.
- **My Aqua** (`profile`) — Bento quick-access hub to **Aqua Weather & Rain Intelligence**, **Map (OpenStreetMap)**, **Water Intel**, **Suppliers** (with **Quality & TDS Badges** on every card: source type, last-tested TDS ppm, Verified Lab / Self-Reported), **Reports**, **Alerts**, **Supplier Hub**, **Admin Console**, and **Terms & Conditions**, plus **English / Telugu** (`en`/`te`), **Light / Dark / System** themes, **Large Text**, and JSON backup/restore/reset.
- **Aqua Weather & Rain Intelligence** (`weather`) — Compact neutral-glass Bento tile on Discover plus full Weather Dashboard, 24h & 7-day forecast charts, Rain Intelligence (estimated daily precipitation + Open-Meteo ERA5 monthly historical rainfall), Visakhapatnam locality/GPS/search location picker, official **IMD** / **CWC Visakhapatnam** / **AP SDMA** alert source links (never fabricated), and educational Weather + Water recommendations. Uses **Open-Meteo** (free, open-source, no API key) behind a pluggable provider interface with local caching and explicit stale/offline states.
- **Aqua Buddy (Offline Open-Source Chatbot)** — Compact **46px / 46dp** icon-only circular liquid-glass mascot launcher positioned cleanly above the detached floating pill dock (with `112dp+` / `118px` bottom scroll clearance so it never overlaps content), opening a glass chat assistant trained locally on ₹15 hub pickup, B2B/gated community partner delivery, tankers & cost splitting, RWH & groundwater recharge, TDS/pH/RO reject-water safety, IMD warnings, live cached Open-Meteo weather, Vizag locality data, and Terms/pricing/copyright — in English & Telugu with **zero API keys** and quick navigation buttons.
- **Animated Launch Intro & Android App Logo** — Obsidian aurora splash introducing **`Aqua` → `V` (`AquaV`) → `AquaVizag`** with concentric cyan ripples (tap to skip), plus full adaptive & density-scaled Android launcher icons (`mipmap-mdpi` through `xxxhdpi` + `mipmap-anydpi-v26`).

A clean frosted footer at the bottom of the Web app hosts the **Prototype · Local-First Preview** notice, **Terms & Conditions** modal (dynamic pricing, fulfillment policy & disclaimers), copyright notice, and the direct **`Get App (.apk)`** download button (`./vizag-aqua.apk`).

## Design Tokens (Obsidian Liquid-Glass & Aurora)

- **Dark Obsidian Canvas**: `#050507` (breaks the heavy all-blue look while Light mode uses crisp `#F4FAFC`)
- **Slow-Moving Aurora Orbs**: Electric Cyan `#00F0FF` (10%), Deep Emerald `#10B981` (8%), Soft Indigo `#6366F1` (8%) behind translucent cards so glass refracts color while scrolling
- **Neutral Frosted Glass**: `rgba(255, 255, 255, 0.05)`, `backdrop-filter: blur(24px) saturate(160%)`, hairline border `1px solid rgba(255, 255, 255, 0.12)`, top inner highlight `inset 0 1px 0 rgba(255, 255, 255, 0.18)`
- **Semantic Status Glows**: Emerald (Adequate), Amber (Limited), Coral-Red (Critical) for locality dots & `hrs / 8 hrs` supply bars
- **Navigation & Motion**: Detached **floating liquid-glass pill dock** with active glow, compact **46px / 46dp** circular AI button pinned above the dock, `118px` / `112dp` bottom scroll clearance across tabs, tactile `scale(0.96)` card taps, and spring tab/sheet transitions

Translucent frosted surfaces automatically fall back to clean solid surfaces where `backdrop-filter` is unavailable, and all transitions respect `prefers-reduced-motion`.

## Local-First Stack

| Layer | Web (GitHub Pages PWA) | Android (`android-kotlin/`) |
| :--- | :--- | :--- |
| UI | React 19 + TypeScript + Tailwind CSS v4 (Glass Primitives) | Kotlin + Jetpack Compose (Material 3 + Edge-to-Edge) |
| Structured Data | IndexedDB (`vizag_aqua_v2` & `vizag_aqua_awareness_v1`) | Room (SQLite + KSP) + DataStore awareness store |
| Preferences | `localStorage` (`light` / `dark` / `system`, `en` / `te`, Large Text) | Jetpack DataStore (`vizag_aqua_prefs_v2`) |
| Weather Cache | `localStorage` (`vizag_aqua_weather_cache_v1`) | Jetpack DataStore (`vizag_aqua_weather_v1`) |
| Weather Provider | Open-Meteo (`WeatherProvider` interface, no API key) | Open-Meteo (`WeatherDataProvider` interface, no API key) |
| Chatbot Assistant | `aquaBuddyEngine.ts` (offline open-source KB + live cache) | `AquaBuddyEngine.kt` (offline open-source KB + Room/cache) |
| App Logo & Splash | `public/icon.svg`, `public/aqua-buddy.png`, `AnimatedSplash.tsx` | `mipmap-*`, `mipmap-anydpi-v26`, `drawable/`, `AnimatedSplashScreen.kt` |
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
- [`docs/TERMS_AND_PRIVACY.md`](docs/TERMS_AND_PRIVACY.md) — Terms & Conditions, dynamic pricing policy (*prices may vary on demand*), fulfillment rules, prototype privacy notice, and copyright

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

---

© 2026 Vizag Aqua. All rights reserved. Prices shown are indicative and may vary on demand.