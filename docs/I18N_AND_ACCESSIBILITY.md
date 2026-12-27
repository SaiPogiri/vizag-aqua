# Internationalization (English / Telugu) & Accessibility

## Language Support

- **Web**: Typed bilingual dictionary in `src/i18n/translations.ts` supporting `en` (English) and `te` (తెలుగు) across all 5 unified navigation areas (**Discover**, **Book**, **Community**, **Learn**, **My Aqua** / **డిస్కవర్**, **బుక్**, **కమ్యూనిటీ**, **నేర్చుకోండి**, **మై ఆక్వా**). Content records (`Locality`, `Community`, `WaterProduct`, `Notification`, `AdminContent`, and all `aqua_awareness_v1.json` guides/quizzes/diagrams) carry native `En`/`Te` fields for instant reload-free switching.
- **Android**: Standard Android resources under `res/values/strings.xml` (English) and `res/values-te/strings.xml` (Telugu), paired with `En`/`Te` fields in the mirrored JSON datasets.
- **Typography**: `Plus Jakarta Sans` (editorial Latin display/body), `Noto Sans Telugu` (crisp Telugu glyph legibility), and `JetBrains Mono` (tabular IDs, TDS, coordinates, prices).

## Visual Accessibility, Themes & Glass Fallbacks

- **Theme Modes (Web & Android)**: Full support for **Light**, **Dark**, and **System** preferences (persisted in `localStorage` on Web and DataStore `theme_mode` on Android).
  - **Light Palette**: `#F4FAFC` soft coastal canvas, `#FFFFFF` cards, `#142D40` primary dark ink, `#637989` secondary text, `#071B35` deep ocean navy, `#087CA7` ocean blue, `#19C7D8` aqua cyan, `#E7F8FA` light aqua accents.
  - **Dark Palette**: `#071B35` deep ocean navy canvas, `#0D2545` elevated surfaces, `#EEF7FB` ink, `#8FB0C4` secondary text, `#19C7D8` aqua cyan accent.
- **Progressive Glassmorphism**: `.va-glass` and `.va-glass-strong` provide crisp translucent frosted surfaces only inside `@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))`; browsers without backdrop blur receive clean, high-contrast solid surfaces automatically.
- **Large Text Mode**: Scales root typography cleanly on Web (`html.text-scale-lg`) and Android (`1.18×` typography multiplier) for older residents without clipping cards or controls.
- **Touch Targets**: Primary actions, segmented switches, form inputs, and navigation controls enforce `>= 40–46px` touch targets.
- **No Hue-Only Statuses**: Every water status, booking state, severity, and badge pairs color with explicit text labels and icons where helpful.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` by disabling lift/scale animations and transitions automatically.
- **Provenance & Honesty**: Every record shows clear Sample / User / Verified labels, and the bottom footer / My Aqua info card clearly discloses Local-First Demo Mode.
