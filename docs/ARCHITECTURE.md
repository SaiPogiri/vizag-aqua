# Vizag Aqua — Architecture (V3 Liquid-Glass + Local-First)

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
│   └── awareness.ts                     # Aqua Awareness module schemas
├── i18n/translations.ts                 # English & Telugu (en / te) dictionary (5-area IA)
├── lib/pricing.ts                       # Haversine distance & ₹15 / ₹20–₹30 engine
├── services/
│   ├── preferences.ts                   # localStorage prefs (Light/Dark/System, EN/TE, Large Text)
│   ├── idbStore.ts                      # IndexedDB v2 store, v1 migration, export/import
│   └── awarenessStore.ts                # IndexedDB vizag_aqua_awareness_v1 loader & progress store
├── hooks/
│   ├── useOnlineStatus.ts               # Browser connectivity listener
│   └── usePWAInstall.ts                 # Web install prompt + iOS Safari guide
├── components/
│   ├── ui/GlassPrimitives.tsx           # GlassCard, BentoGrid, GlassStatusChip, GlassProgress,
│   │                                    # GlassSearchBar, GlassServiceCard, GlassModalSheet
│   ├── AppShell.tsx                     # Frosted top bar, mobile floating dock, bottom APK/demo footer
│   ├── OfflineIndicator.tsx             # Offline connectivity notice
│   ├── PWAInstallButton.tsx             # Direct ./vizag-aqua.apk HEAD check + download
│   ├── common/ProvenanceTag.tsx         # Sample / User / Verified labels
│   ├── resident/                        # Discover Bento Home, Booking, Suppliers, Reports, Alerts, My Aqua
│   ├── awareness/                       # Aqua Awareness Hub, home guides, RWH calculator, quizzes, challenges
│   ├── communities/                     # Colony/Apartment/Ward communities & tanker splitter
│   ├── supplier/                        # Registration, vehicles, pricing, queue, reviews
│   ├── admin/                           # Local demo admin console & Recharts analytics
│   ├── intelligence/                    # Water status, TDS/pH quality, conservation
│   └── map/                             # Leaflet + OpenStreetMap with Map/List toggle
├── App.tsx                              # Central state container wired to IndexedDB & theme cycling
├── main.tsx                             # Entry point + SW registration
└── index.css                            # Tailwind v4 + V3 liquid-glass tokens & @supports fallbacks
```

## Android Module Structure (`android-kotlin/`)

```text
app/src/main/
├── assets/data/
│   ├── vizag_seed_v2.json               # Core V2 seed dataset (exact mirror of Web)
│   └── aqua_awareness_v1.json           # Awareness dataset (exact mirror of Web)
├── res/values/strings.xml               # English strings
├── res/values-te/strings.xml            # Telugu strings
└── java/in/vizagaqua/app/
    ├── MainActivity.kt                  # enableEdgeToEdge(), Light/Dark/System theme resolver
    ├── data/
    │   ├── Models.kt                    # Room entities, DAOs, VizagAquaDatabase
    │   ├── AwarenessModels.kt           # Awareness dataset loader & DataStore progress store
    │   ├── PreferencesStore.kt          # DataStore Preferences (themeMode, language, largeText)
    │   └── SeedLoader.kt                # JSON seed importer & v1 migration
    ├── work/
    │   └── LocalMaintenanceWorker.kt    # WorkManager deferred local checks
    └── ui/
        ├── Theme.kt                     # V3 tokens (#071B35, #087CA7, #19C7D8, #E7F8FA, #F4FAFC)
        ├── VizagAquaScreens.kt          # 5-area shell (Discover, Book, Community, Learn, My Aqua)
        └── AwarenessScreen.kt           # Native Aqua Awareness screens & RWH calculator
```

## GitHub Pages & PWA Configuration

- `vite.config.ts` sets `base: './'` so assets, JSON seeds, PWA icons, and `./vizag-aqua.apk` resolve correctly on both root domains and `/vizag-aqua/`.
- Workbox precaches JS/CSS/HTML/SVG/JSON (`maximumFileSizeToCacheInBytes: 5 MiB`), caches OpenStreetMap tiles with `StaleWhileRevalidate`, and excludes `.apk` files from `navigateFallback` via `navigateFallbackDenylist: [/^\/api\//, /\.apk$/i]`.
