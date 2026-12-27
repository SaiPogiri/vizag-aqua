# Testing, Verification & Release Guide

## Automated Checks (Web)

```bash
npm run lint    # TypeScript strict check (tsc --noEmit) + server.ts syntax check
npm run build   # Vite production build + PWA manifest & service worker generation
```

## Functional QA Checklist

### Core & Local-First Persistence
- [ ] Seed data loads cleanly on first launch from `public/data/vizag_seed_v2.json`.
- [ ] Legacy v1 `localStorage` keys migrate losslessly into IndexedDB with backup preserved.
- [ ] Export JSON downloads a valid backup; Import JSON rejects malformed files safely and restores valid backups.
- [ ] Reset Demo requires inline confirmation and restores clean sample state.
- [ ] Offline banner displays cleanly when connectivity drops; app shell stays usable.

### Modules
- [ ] **Hub Pickup, B2B & Partner Onboarding**: Verify individual 20L RO cans are flat ₹15 Hub Self-Pickup (no home delivery toggle); book partner-delivered tanker; submit B2B / Gated Community quote with volume tier & GST estimate; verify quote tracker persistence; register a Delivery Partner / Supplier and confirm it appears in the Supplier Directory; rapid double-click blocked by idempotency key.
- [ ] **Aqua Communities**: Switch Colony/Apartment/Ward filters; join/leave community; create post/comment; react/confirm; vote in poll; calculate shared tanker contribution per household; flag & moderate post.
- [ ] **Supplier**: Register/update profile; add/toggle vehicle capacity; edit product pricing; toggle availability dates; accept/progress/complete/reject booking with timeline updates.
- [ ] **Admin Demo**: Verify local-demo notice; update locality water status; toggle supplier verified-sample flag; resolve water report; moderate flagged post; create/toggle conservation content; inspect Recharts analytics.
- [ ] **Water Intelligence & Map**: Filter by locality/status; view TDS/pH water quality records; run Vizag RWH calculator; toggle Map/List views; handle offline map tiles gracefully.
- [ ] **i18n & Theme**: Toggle English ↔ Telugu, Light ↔ Dark, Standard ↔ Large Text across mobile, tablet, and desktop widths.

## GitHub Pages & Android APK Release

1. Push to `main`.
2. Verify `.github/workflows/build-android-apk.yml` completes:
   - Compiles `android-kotlin` debug APK (`compileSdk = 34`, Room + KSP, DataStore, WorkManager).
   - Copies APK to `public/vizag-aqua.apk`.
   - Builds `dist/` with `base: './'`.
   - Deploys `dist/` to GitHub Pages.
3. On `https://saipogiri.github.io/vizag-aqua/`, click **Get App (.apk)** and verify direct binary download (no redirect, not an HTML page).
