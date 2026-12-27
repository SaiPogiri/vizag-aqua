# Local Storage, Schema Versioning & Migration Guide

## Storage Split

### Web (`src/services/idbStore.ts` + `src/services/preferences.ts`)
- **IndexedDB (`vizag_aqua_v2`, schema version `2`)**: 16 object stores matching the entities in `docs/DATA_MODEL.md`.
- **`localStorage` (`vizag_aqua_prefs_v2`)**: Lightweight preferences (`theme`, `language`, `largeText`, `activeLocalityId`, `activeRole`, `schemaVersion`, `vendorOnline`).
- **One-time backup key (`vizag_aqua_v1_backup`)**: Saved automatically before migrating legacy v1 keys (`vizag_aqua_orders_cache`, `vizag_aqua_reports_cache`, `vizag_aqua_vendor_online`).

### Android (`Room` + `DataStore`)
- **Room (`vizag_aqua_v2.db`, version `1` with destructive fallback disabled)**: Structured tables synced from `assets/data/vizag_seed_v2.json`.
- **DataStore (`vizag_aqua_prefs`)**: Theme, language (`en`/`te`), large text, active locality, active role, and `v1Migrated` flag.
- **Legacy v1 migration**: `SeedLoader.kt` reads old `SharedPreferences("vizag_aqua_cache")` JSON orders once and inserts them into Room as `recordSource = "user"` without deleting the original preference until confirmed.

## Data Safety Features

1. **Export Backup**: Downloads a single timestamped JSON snapshot containing schema version, preferences, and all 16 IndexedDB stores.
2. **Import Backup**: Validates JSON structure and `schemaVersion`, checks required store keys, and merges/restores safely with clear error feedback on invalid files.
3. **Reset Demo Data**: Requires explicit confirmation in Profile / Preferences before clearing local user records and re-seeding from `public/data/vizag_seed_v2.json`.
4. **Duplicate Prevention**: Orders and water reports use deterministic client-side `idempotencyKey` checks (time-bucketed signature) to block accidental double-taps.
5. **Offline Support**: Service worker precaches the app shell and JSON seed data; OpenStreetMap tiles use `StaleWhileRevalidate`, and missing connectivity falls back gracefully to the structured list view.
