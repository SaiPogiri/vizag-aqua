# Vizag Aqua — Open-Source to Secured Production Migration Guide

This document is your living blueprint for launching **Vizag Aqua** at ₹0/month using 100% open-source software today, and upgrading each layer to secured, scalable, Play Store / App Store production resources effortlessly when demand grows.

---

## 1. Philosophy: Build Open First, Swap Only What Needs Security

Everything in Vizag Aqua V2 is isolated behind clean local-first repositories:

- **Web App (Today)**: React 19 + TypeScript + Vite + Tailwind CSS v4 + `vite-plugin-pwa` (zero backend DB, zero API routes — structured data in **IndexedDB** via `src/services/idbStore.ts`, preferences in **`localStorage`** via `src/services/preferences.ts`, seed data in `public/data/vizag_seed_v2.json`)
- **Native Android App (Today)**: Complete Kotlin + Jetpack Compose project inside `/android-kotlin/` using **Room**, **DataStore**, **WorkManager**, and `assets/data/vizag_seed_v2.json` (build APK via Android Studio or `.github/workflows/build-android-apk.yml`)
- **Maps**: Leaflet + OpenStreetMap tiles (BSD / ODbL — zero API keys)
- **Pricing Engine**: `src/lib/pricing.ts` (flat ₹15 RO hub self-pickup, tanker pricing, plus tiered B2B / gated community partner-delivery quotes in `B2BMarketplace.tsx`)

Because all reads/writes pass through `src/services/idbStore.ts` on web (and `VizagAquaDatabase` DAOs in `android-kotlin/`), **moving to a real secured database or auth provider later requires replacing only the repository layer**, without rewriting UI screens.

---

## 2. Open-Source vs. Secured Production Stack Matrix

| Layer | Today (₹0 Open-Source) | Secured Growth Stack | Easy Upgrade Alternative |
| :--- | :--- | :--- | :--- |
| **Android & iOS App** | Installable PWA (`vite-plugin-pwa`) | **Capacitor** (MIT) wrapping same `dist/` into Play Store `.aab` & App Store `.ipa` | Expo / React Native (only if you need heavy background GPS tracking) |
| **Database** | Browser `localStorage` + Express memory | **Supabase** (PostgreSQL + Row Level Security, open-source self-hostable) | **Firebase Firestore** or **Cloud SQL (PostgreSQL)** |
| **User Login / Auth** | Local mode switch (Customer / Vendor) | **Supabase Auth** or **Firebase Auth** (Phone OTP + Google Sign-In) | **Appwrite** (self-hosted open-source) |
| **Payments** | Cash / UPI on handover | **Razorpay UPI Autopay / QR** (or Cashfree / PhonePe PG) | Start with zero-fee UPI QR + driver confirmation until ₹50k/month GMV |
| **Maps & Geocoding** | OpenStreetMap + Leaflet tiles | Self-hosted **PMTiles / Protomaps** or **Mapbox / Google Maps Platform** | Keep Leaflet + OpenStreetMap with **MapTiler** free tier |
| **SMS / WhatsApp Alerts** | In-app live stepper | **MSG91 / Twilio** or **WhatsApp Business Cloud API** | Free Web Push Notifications (`VAPID` / FCM) first |
| **Analytics & Errors** | Local stats | **Sentry** (open-source SDK) + **PostHog** (open-source self-hostable) | Plausible / Umami |
| **Hosting & SSL** | Local dev / AI Studio preview | **Cloudflare Pages + Render / Railway / Fly.io** or **GCP Cloud Run** | Single ₹450/mo VPS with **Caddy** auto-HTTPS |

---

## 3. Easy Step-by-Step Migration Plan

### Phase A: Move Data & Accounts to Secured Cloud (1–2 Hours)

1. **Create a Supabase or Firebase project** (both offer generous free tiers to start).
2. **Add Row-Level Security (RLS) / Security Rules** immediately:
   - Customers can only **read/create their own orders** (`auth.uid() = customer_id`).
   - Customers can **never** update order status to `delivered` or edit prices (`unit_price` and `total_price` must be recalculated server-side!).
   - Vendors can only update orders assigned to their `hub_id` or `vendor_id`.
   - Water leak reports are publicly readable (without user phone numbers!) and writable by authenticated users with rate limits.
3. **Create these 4 core SQL tables** (Postgres / Supabase):
   - `profiles` (`id`, `full_name`, `phone`, `role` ENUM `customer | vendor | admin`, `aqua_drops`, `created_at`)
   - `hubs` (`id`, `name`, `area`, `lat`, `lng`, `type`, `pickup_price`, `is_online`, `tds_ppm`, `last_tested_at`)
   - `orders` (`id`, `customer_id`, `hub_id`, `product_id`, `mode`, `qty`, `unit_price`, `total_price`, `platform_fee`, `vendor_payout`, `eco_fund`, `status`, `created_at`)
   - `water_reports` (`id`, `reporter_id`, `category`, `area`, `landmark`, `severity`, `est_liters_day`, `lat`, `lng`, `status`, `created_at`)
4. **Swap `src/services/dataAdapter.ts`**:
   - Keep the exact exported functions: `loadOrders()`, `createOrder()`, `updateOrderStatus()`, `deleteOrder()`, `loadReports()`, `createReport()`.
   - Switch from `localStorage`/local fetch to Supabase JS SDK or Firebase SDK.
   - Store all public browser keys in `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) — **never** put `SERVICE_ROLE_KEY` or Razorpay secret in frontend code!

### Phase B: Move Pricing & Payment Logic Server-Side (2 Hours)

Never trust a price sent from the user's phone once real money flows:

1. Client sends only `{ productId, mode, qty, hubId, slot, returnedEmptyCan }`.
2. Backend (Edge Function / Express route) validates whether the order is a flat `₹15` hub self-pickup or a partner-delivered B2B / gated community / tanker order and recalculates unit pricing server-side.
3. Backend creates a Razorpay Order (`amount` in paise) and returns `order_id`.
4. After UPI payment succeeds, **verify the HMAC-SHA256 webhook signature** on the server using `RAZORPAY_WEBHOOK_SECRET` before marking the order `paid`.
5. Keep **Cash / UPI on Handover** enabled for first-time customers in Vizag to maximize trust.

### Phase C: Package for Google Play Store & Apple App Store (Half Day)

Because this app is already a mobile-first Vite PWA, **Capacitor** wraps the exact same web build into native Android and iOS apps without rewriting code:

```bash
# 1. Install Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios @capacitor/geolocation @capacitor/push-notifications

# 2. Initialize Capacitor
npx cap init "Vizag Aqua" "in.vizagaqua.app" --web-dir dist

# 3. Build web bundle & add native projects
npm run build
npx cap add android
npx cap add ios

# 4. Sync web build into native projects whenever UI updates
npx cap sync
```

- **Android (Play Store)**: Open with `npx cap open android` in Android Studio → generate signed `.aab` bundle → upload to Google Play Console ($25 one-time fee).
- **iOS (App Store)**: Open with `npx cap open ios` in Xcode (macOS required) → archive & upload to TestFlight / App Store Connect ($99/year fee).
- **Live Updates**: For UI/pricing text updates, ship directly through web hosting first; push native builds only for permission/plugin changes.

### Phase D: Open-Source Maps → High-Traffic Scale

- **Under 50k visits/month**: OpenStreetMap standard tiles + Leaflet work cleanly (respect OSM tile usage policy: cache tiles in service worker and show attribution).
- **50k–500k visits/month**: Switch tile URL in `HubMapView.tsx` to **Protomaps (PMTiles)** hosted on Cloudflare R2 (near ₹0 egress cost!) or **MapTiler** / **Stadia Maps**.
- **Live driver turn-by-turn routing**: Use open-source **OSRM** / **Valhalla** or Google Maps deep link (already wired for drivers).

---

## 4. Non-Negotiable Security Checklist Before Public Launch

- [ ] **HTTPS everywhere** (automatic on Cloudflare / Cloud Run / Caddy).
- [ ] **No secrets in frontend**: Verify `dist/` contains zero secret keys, DB URLs, or webhook secrets.
- [ ] **Database RLS / Rules locked**: Test as an unauthenticated user and confirm zero access to other users' phone numbers, addresses, or orders.
- [ ] **Server-side pricing validation**: Reject any client-submitted `unitPrice` or `totalPrice`.
- [ ] **Webhook signature verification**: Always verify Razorpay/payment signatures with timing-safe equality.
- [ ] **Rate limiting & abuse protection**: Protect `/api/orders`, OTP endpoints, and `/api/reports` with rate limiting (e.g., `express-rate-limit` + Cloudflare Turnstile).
- [ ] **Input sanitization**: Validate lat/lng bounds (Visakhapatnam box: `17.5–18.0 N`, `83.0–83.6 E`), string lengths, and enums.
- [ ] **Backups & Audit Logs**: Enable daily automated Postgres backups before onboarding apartment RWAs.
- [ ] **Water Quality Compliance**: Record daily TDS (ppm), pH, and FSSAI license number per partner RO hub; display last tested timestamp on every pickup card.
- [ ] **Privacy Policy & Data Deletion**: Required by both Google Play Store and Apple App Store — include an easy "Delete Account & Data" option.

---

## 5. Revenue & Sustainability Guardrails (Vizag Model)

1. **₹15 Self-Pickup Flywheel**: Zero rider cost, high repeat frequency, brings foot traffic directly to partner RO hubs, cuts 100% last-mile fuel emissions (no individual home delivery).
   - Typical split on ₹15: ₹9 RO plant + maintenance · ₹3 hub partner margin · ₹2 platform fee · ₹1 Aqua Eco Fund (leak fixes & RWH grants).
2. **Partner Delivery for Companies & Gated Communities (B2B)**: Instead of costly single-can home deliveries, verified suppliers and local delivery partners fulfill consolidated bulk drops to IT parks, offices, apartments, gated communities, hotels, hospitals, and events.
   - Tiered bulk 20L can estimates: ₹22 (1–49), ₹19 (50–199), ₹16 (200+ / monthly contract).
3. **High-Margin Growth Engines**:
   - **Monthly Can Subscription Pass** (30 cans locked rate, guaranteed morning slot, predictable recurring cash flow).
   - **Apartment / RWA Tanker Pooling** (commission ₹50–₹120 per 5k/10k L tanker + digital meter receipt).
   - **Verified Quality Audit & B2B Offices** (cafes, hostels, IT offices in Rushikonda/Madhurawada IT SEZ).
   - **RO Reject-Water Micro-Loop** (partner hubs pipe reject water directly to car washes, gardens, and construction dust control).

---

## 6. Estimated Monthly Cost Roadmap

| Stage | Monthly Orders | Recommended Infra | Estimated Monthly Cost |
| :--- | :--- | :--- | :--- |
| **Pilot (Today)** | 0 – 500 | Local PWA + Free Hosting + OSM | **₹0** |
| **Ward Launch (Madhurawada)** | 500 – 5,000 | Supabase Free + Cloudflare Pages + UPI QR | **₹0 – ₹1,200** |
| **Multi-Zone Vizag** | 5,000 – 30,000 | Supabase Pro + SMS/WhatsApp + Capacitor Apps | **₹4,000 – ₹12,000** |
| **City Scale** | 30,000+ | Dedicated Postgres + PMTiles R2 + Load-Balanced API | **₹20,000 – ₹45,000** |

---

*Maintained inside the repository at `/docs/SECURED_MIGRATION_GUIDE.md` and readable interactively in the app's **Docs** tab.*
