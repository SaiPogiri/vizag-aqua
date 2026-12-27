# Vizag Aqua — Native Kotlin Android APK

This folder contains the complete native **Kotlin + Jetpack Compose** Android app featuring the **Obsidian Liquid-Glass (`#050507`) & Aurora** UI:
- Translucent obsidian canvas with 3 slow-moving ambient aurora gradient orbs (`#00F0FF`, `#10B981`, `#6366F1`), neutral frosted glass cards, mesh-glass hero, asymmetrical Bento grid, unified metrics strip, glowing locality status dots & `hrs / 8 hrs` supply bars
- Detached **floating liquid-glass pill dock** with spring tab transitions, compact **46dp** icon-only circular **Aqua Buddy** chatbot pinned cleanly above the dock, and **112dp+ bottom scroll clearance** on every tab
- 3-mode Booking Hub: **₹15 RO Hub Self-Pickup & Tankers** (no individual home delivery), **B2B / Gated Community** tiered bulk quotes, and **Deliver / Sell Partner** onboarding
- Animated splash launch screen and adaptive app launcher icons
- Live **Open-Meteo** Aqua Weather & Rain Intelligence with DataStore caching and IMD/CWC/AP SDMA links
- Local on-device **Room + DataStore + WorkManager** persistence (zero backend / zero mandatory API keys)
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
© 2026 Vizag Aqua. All rights reserved. Prices shown are indicative and may vary on demand.
