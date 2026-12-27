# Vizag Aqua — Architecture (Obsidian Liquid-Glass + Local-First)

## Core Principles

1. **Zero Backend / Zero Mandatory Keys**: Runs entirely in the browser (GitHub Pages static hosting) and on-device on Android. No REST API, cloud database, or paid API keys are required.
2. **Local-First Persistence**:
   - **Web**: IndexedDB `vizag_aqua_v2` (core water services, bookings, communities, reports, suppliers, admin demo), IndexedDB `vizag_aqua_awareness_v1` (learning guides, quiz scores, challenge badges), and `localStorage` (`language`, `theme: light|dark|system`, `largeText`, `activeLocalityId`, `activeRole`).
   - **Android**: Room (`VizagAquaDatabase`), DataStore Preferences (`vizag_aqua_prefs_v2` for settings including `themeMode`, and `vizag_aqua_awareness_v1` for learning progress), and WorkManager for deferred local maintenance.
3. **Mirrored Seed Assets**: Identical JSON files ship on both platforms:
   - `public/data/vizag_seed_v2.json` === `android-kotlin/app/src/main/assets/data/vizag_seed_v2.json`
   - `public/data/aqua_awareness_v1.json` === `android-kotlin/app/src/main/assets/data/aqua_awareness_v1.json`
4. **Provenance Clarity**: Every record explicitly tracks `recordSource: 'sample' | 'user' | 'verified'`.

## Web Module Structure

```text
src/
├── types/
│   ├── v2.ts                            # Core 16-entity schemas & enums
│   ├── awareness.ts                     # Aqua Awareness module schemas
│   ├── marketplace.ts                   # Subscriptions, Quality/TDS, Delivery Proof, Sump/Ledger, Ward Pulse
│   └── weather.ts                       # Provider-independent weather & advisory types
├── i18n/translations.ts                 # English & Telugu (en / te) dictionary (5-area IA)
├── lib/pricing.ts                       # Haversine distance, ₹15 hub pickup & tanker pricing engine
├── services/
│   ├── preferences.ts                   # localStorage prefs (Light/Dark/System, EN/TE, Large Text)
│   ├── idbStore.ts                      # IndexedDB v2 store, v1 migration, export/import
│   ├── awarenessStore.ts                # IndexedDB vizag_aqua_awareness_v1 loader & progress store
│   ├── marketplaceStore.ts              # localStorage aquav_marketplace_state_v1 (plans, subs, OTP, sump, ledger, ward pulse)
│   ├── weatherProviders.ts              # Open-Meteo adapter (forecast, ERA5 archive, geocoding)
│   ├── weatherService.ts                # Caching, offline/stale states, GPS helper, IMD links, tips
│   └── aquaBuddyEngine.ts               # Offline open-source EN/TE chatbot trained on Vizag data
├── hooks/
│   ├── useOnlineStatus.ts               # Browser connectivity listener
│   └── usePWAInstall.ts                 # Web install prompt + iOS Safari guide
├── components/
│   ├── ui/GlassPrimitives.tsx           # GlassCard, BentoGrid, GlassStatusChip, GlassProgress,
│   │                                    # GlassSearchBar, GlassServiceCard, GlassModalSheet
│   ├── AppShell.tsx                     # Ambient aurora orbs, translucent top bar, floating pill dock, bottom clearance
│   ├── OfflineIndicator.tsx             # Offline connectivity notice
│   ├── PWAInstallButton.tsx             # Direct ./vizag-aqua.apk HEAD check + download
│   ├── common/
│   │   ├── ProvenanceTag.tsx            # Sample / User / Verified labels
│   │   ├── QualityBadge.tsx             # Source type, last-tested TDS ppm & verification badge
│   │   ├── WardPulseAndCivicCard.tsx    # Crowd-sourced ward status bar + GVMC Dial-a-Tanker (1800 425 0009)
│   │   ├── TermsModal.tsx               # EN/TE Terms, dynamic pricing, fulfillment & copyright modal
│   │   └── AnimatedSplash.tsx           # Obsidian aurora Aqua -> V (AquaV) -> AquaVizag kinetic intro
│   ├── chatbot/
│   │   └── AquaBuddyWidget.tsx          # Compact 46px circular liquid-glass bot pinned above dock & glass drawer
│   ├── subscriptions/
│   │   └── SubscriptionsMarketplace.tsx # Unified Home/B2B plans, publisher, schedule builder, Pause/Skip, deposits & GST
│   ├── resident/                        # Obsidian mesh-glass Hero, asymmetrical Bento Home, Booking (4-mode hub),
│   │                                    # DeliveryProofModal (4-digit OTP + photo), B2BMarketplace, Suppliers, My Aqua
│   ├── weather/                         # Neutral-glass Bento WeatherCompactCard, AquaWeatherView, WeatherIcon
│   ├── awareness/                       # Aqua Awareness Hub, home guides, RWH calculator, quizzes, challenges
│   ├── communities/                     # Communities + SocietyWatchmanPanel (sump slider, CSV ledger, 2-3 split)
│   ├── supplier/                        # Registration, vehicles, pricing, queue, reviews
│   ├── admin/                           # Local admin console & Recharts analytics
│   ├── intelligence/                    # Water status, TDS/pH quality, conservation
│   └── map/                             # Leaflet + OpenStreetMap with Map/List toggle
├── App.tsx                              # Central state container wired to IndexedDB & theme cycling
├── main.tsx                             # Entry point + SW registration
└── index.css                            # Tailwind v4, obsidian #050507, aurora orbs, frosted glass & spring motion
```

## Android Module Structure (`android-kotlin/`)

```text
app/src/main/
├── assets/data/
│   ├── vizag_seed_v2.json               # Core V2 seed dataset (exact mirror of Web)
│   └── aqua_awareness_v1.json           # Awareness dataset (exact mirror of Web)
├── res/
│   ├── drawable/                        # aqua_buddy_mascot.png & vizag_aqua_logo.png
│   ├── mipmap-anydpi-v26/               # Adaptive ic_launcher.xml & ic_launcher_round.xml
│   ├── mipmap-mdpi..xxxhdpi/            # Density-scaled launcher icons & adaptive foregrounds
│   ├── values/                          # English strings.xml & ic_launcher_background color
│   └── values-te/strings.xml            # Telugu strings
└── java/in/vizagaqua/app/
    ├── MainActivity.kt                  # enableEdgeToEdge(), Light/Dark/System, AnimatedSplashScreen
    ├── data/
    │   ├── Models.kt                    # Room entities, DAOs, VizagAquaDatabase
    │   ├── AwarenessModels.kt           # Awareness dataset loader & DataStore progress store
    │   ├── MarketplaceStore.kt          # SharedPreferences + org.json store (plans, subs, OTP proof, sump, ledger, ward pulse)
    │   ├── WeatherService.kt            # Open-Meteo adapter, DataStore cache & water advisories
    │   ├── AquaBuddyEngine.kt           # Offline open-source EN/TE chatbot engine
    │   ├── PreferencesStore.kt          # DataStore Preferences (themeMode, language, largeText)
    │   └── SeedLoader.kt                # JSON seed importer & v1 migration
    ├── work/
    │   └── LocalMaintenanceWorker.kt    # WorkManager deferred local checks
    └── ui/
        ├── Theme.kt                     # Obsidian #050507, neutral glass tokens, root LocalContentColor dark-mode contrast fix
        ├── AnimatedSplashScreen.kt      # Staged kinetic splash: Aqua -> V (AquaV) -> AquaVizag with ripple rings
        ├── AquaBuddyOverlay.kt          # Compact 46dp circular liquid-glass FAB & ModalBottomSheet chat
        ├── MarketplaceComponents.kt     # Quality/TDS badge, WardPulse & GVMC card, Gate OTP dialog, Subscriptions, Watchman Mode
        ├── VizagAquaScreens.kt          # AuroraAmbientBackground, FloatingLiquidDock, Bento Home, 4-mode Book, 112dp clearance
        ├── WeatherScreen.kt             # Neutral-glass CompactWeatherRow & full Weather/Rain/Alerts screen
        └── AwarenessScreens.kt          # Native Aqua Awareness screens & RWH calculator
```

## GitHub Pages & PWA Configuration

- `vite.config.ts` sets `base: './'` so assets, JSON seeds, PWA icons, and `./vizag-aqua.apk` resolve correctly on both root domains and `/vizag-aqua/`.
- Workbox precaches JS/CSS/HTML/SVG/JSON (`maximumFileSizeToCacheInBytes: 5 MiB`), caches OpenStreetMap tiles with `StaleWhileRevalidate`, and excludes `.apk` files from `navigateFallback` via `navigateFallbackDenylist: [/^\/api\//, /\.apk$/i]`.
- Legal, dynamic pricing (*prices may vary on demand*), fulfillment policy, and `© 2026 AquaV. All rights reserved.` live in `docs/TERMS_AND_PRIVACY.md` and are surfaced via `TermsModal.tsx` (Web) and the `AlertDialog` in `MoreScreen` (Android).
