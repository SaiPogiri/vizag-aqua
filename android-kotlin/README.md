# Vizag Aqua — Native Kotlin Android APK

This folder contains the complete native **Kotlin + Jetpack Compose** Android app matching the black-glass **Vizag Aqua** UI, with:
- ₹15 RO Hub Pickup vs ₹20–₹30 Demand-Priced Home Delivery (plus 3k/5k/10k tankers)
- Customer & Vendor modes in one app
- Local on-device `SharedPreferences` cache (zero server / zero DB required)
- One-tap OpenStreetMap launch for delivery addresses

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
