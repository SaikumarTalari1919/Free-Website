# Maintenance Log — Free-Website & FreeTextToSpeech Web

## 2026-12-21 — Production Readiness Audit & Upgrade

- Audited all routes, assets, links, security/PII patterns, and GitHub Pages base path configuration.
- Upgraded **Instant Voice** (`src/components/InstantVoicePanel.tsx`): added Pause/Resume controls, robust async voice loading with retry timer, empty-text validation, exact post-playback message, and dedicated `instant_voice_*` GA4 events.
- Expanded **GA4 event taxonomy** (`src/utils/analytics.ts`) with full separation of general, Instant Voice, AI Voice, Desktop, and PWA events plus coarse `input_length_range` bucketing and explicit SPA `page_view` tracking (`send_page_view: false`).
- Added `FAQPage` JSON-LD structured data on `/faq` alongside `WebSite` and `SoftwareApplication` schemas on `/`.
- Added Mac/Mobile Web Studio priority notice on `/download`.
- Bumped service worker cache version (`voxstudio-web-v2`).
- Fixed `AiVoiceStudioPanel` React hook ref warning (`hasCachedModelRef`).
- Created `OPEN_SOURCE_IMPACT.md`, `MAINTENANCE_LOG.md`, and `TEST_REPORT.md`.

## 2026-12-21 — FreeTextToSpeech Web Launch Implementation

- Built `/studio` three-mode web studio (`Instant Voice`, `AI Voice` using `kokoro-js@1.2.1` + `onnx-community/Kokoro-82M-v1.0-ONNX` in an ES Web Worker, `Desktop Studio`).
- Added PWA manifest, official PNG icons, service worker offline shell, and `Install FreeTextToSpeech` modal (Android, iOS/iPad, Mac Safari Add to Dock).
- Verified real in-browser Kokoro-82M WASM q8 download (~88 MB) and non-silent WAV synthesis.

## 2026-12-21 — Initial FREE Website & FreeTextToSpeech Launch Site

- Built 13 static routes, self-hosted fonts (`@fontsource`), original FREE SVG branding, 1200×630 OG image, genuine FreeTextToSpeech screenshots, release demo video, and 18 generated Kokoro-82M audio samples + `The Empty Chair` dialogue.
