# AquaV (formerly Vizag Aqua) — Native Kotlin Android APK

This folder contains the complete native **Kotlin + Jetpack Compose** Android app with **100% Web feature parity** in the **Obsidian Liquid-Glass (`#050507`) & Aurora** UI:
- **Brand & Splash**: Renamed to **AquaV** (`ఆక్వాV` in Telugu) with the obsidian aurora splash sequence **`Aqua` → `V` (`AquaV`) → `AquaVizag`**, adaptive app launcher icons, and full night-mode contrast fixes (`LocalContentColor` provided at theme root)
- **Obsidian Glass Shell**: Deep obsidian `#050507` canvas with 3 slow-moving ambient aurora gradient orbs (`#00F0FF`, `#10B981`, `#6366F1`), neutral frosted glass cards, mesh-glass hero, asymmetrical Bento grid, unified metrics strip, glowing locality status dots & `hrs / 8 hrs` supply bars
- **Dock & AI Bot**: Detached **floating liquid-glass pill dock**, compact **46dp** circular **Aqua Buddy** chatbot pinned cleanly above the dock, and **112dp+ bottom scroll clearance** on every tab
- **4-Mode Booking & Marketplace**: **Pickup / Tanker** (flat **₹15** RO hub self-pickup + **4-digit Gate OTP Delivery Proof**), **Subscriptions** (open to **all registered suppliers** for Home & B2B across 20L cans, bottled cases & 3k–20kL tankers with schedule builder, Pause/Skip, Can/Bottle Deposit Tracker & GST summary), **B2B / Gated** bulk quotes, and **Partner** onboarding
- **Quality & TDS Badges**: Source type (`RO Purified`, `Mineral`, `Municipal / Godavari`, `Borewell Non-Potable`), last-tested TDS ppm, and `Verified Lab` / `Self-Reported` status on supplier cards and subscription plans
- **Society & Watchman Mode (Community tab)**: **Sump / Tank Level Estimator** slider (`<25%` alert), **2–3 neighbor Group / Split Tanker**, and **Monthly Tanker Ledger** with billed/unbilled toggle and **CSV export** share sheet
- **Hyperlocal Ward Pulse & GVMC Fallback (Discover tab)**: One-tap `Water Came` / `Low Pressure` / `Dry Tap` reporting for 8 Vizag wards plus **GVMC Dial-a-Tanker (`1800 425 0009`)** call & complaint card
- **Local-First Persistence**: `Room` + `DataStore` + `SharedPreferences` (`aquav_marketplace_v1`) + `WorkManager` (zero backend / zero mandatory API keys)
- Live **Open-Meteo** Aqua Weather & Rain Intelligence with DataStore caching and IMD/CWC/AP SDMA links
- In-app **Terms, Conditions & Copyright** dialog in **My Aqua / More** covering dynamic pricing (*prices may vary on demand*), Hub Self-Pickup vs Partner Bulk Delivery, Prototype Preview notice, and third-party sources

## Direct Download on GitHub Pages (No Redirection)

1. Push this repo to GitHub.
2. In your GitHub repo go to **Settings → Pages → Source** and choose **GitHub Actions**.
3. The workflow `.github/workflows/build-android-apk.yml` automatically:
   - Compiles the Kotlin app into `vizag-aqua.apk`
   - Places it inside `dist/vizag-aqua.apk` right beside `index.html`
   - Deploys everything to GitHub Pages so clicking **Get App (.apk)** downloads the APK directly with zero redirection!

## Build Locally in Android Studio
1. Open `/android-kotlin` in **Android Studio**.
2. Wait for Gradle Sync.
3. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
4. Copy `app/build/outputs/apk/debug/app-debug.apk` to `public/vizag-aqua.apk` if you want to commit the binary manually.

---
© 2026 AquaV. All rights reserved. Prices shown are indicative and may vary on demand.
