# Test Report — Free-Website & FreeTextToSpeech Web

**Audit date:** December 21, 2026  
**Environment:** Windows 11 x64, Node.js `v24.18.0`, Vite `6.4.6` production preview (`http://127.0.0.1:4173/Free-Website/`), Chromium webview QA + headless Microsoft Edge Lighthouse `13.9.1`.

## Static Checks & Build

| Check | Result | Status |
| --- | --- | --- |
| TypeScript (`npm run typecheck`) | Passed (`exit 0`, strict mode) | VERIFIED |
| ESLint (`npm run lint`) | Passed (`0` errors, `0` warnings) | VERIFIED |
| Production build (`npm run build`) | Passed (`exit 0`, 12 static route HTML files, `404.html`, `.nojekyll`) | VERIFIED |
| Security & PII scan (`src/`) | `SECURITY_SCAN_CLEAN=YES` (no API keys, tokens, local paths, Google Fonts, or private notes) | VERIFIED |

## Lighthouse 13.9.1 (Production Preview, Mobile Default)

| Route | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` (Before fixes) | 69 | 97 | 100 | 100 | 3.9 s | 0.414 | 120 ms |
| `/` (After CLS/LCP/contrast fixes) | **93** | **100** | **100** | **100** | **2.9 s** | **0** | **150 ms** |
| `/studio/` (Before fixes) | 81 | 97 | 100 | 100 | — | — | — |
| `/studio/` (After fixes) | **95** | **97** | **100** | **100** | **2.9 s** | **0** | **20 ms** |

## Phase 2 — Instant Voice & Zero Auto-Download

- Homepage network check: `19` requests, **`0` requests** to `huggingface.co`, `.onnx`, or `kokoro.worker`. — **VERIFIED**
- Studio (`/studio/` Instant Voice default) network check: `23` requests, **`0` requests** to `huggingface.co`, `.onnx`, or `kokoro.worker`. — **VERIFIED**
- Empty-text validation: Displays `"Enter some text before tapping Speak."` — **VERIFIED**
- Export-unavailable disclosure and external-service warning logic present. — **VERIFIED**
- Pause/Resume/Stop controls implemented; headless webview `speechSynthesis` finishes immediately without audible output, so live Pause/Resume interaction should also be confirmed on a desktop/mobile browser with audio output. — **IMPLEMENTED BUT UNVERIFIED** (audible playback & pause timing in headless env)

## Phase 3 — Real Kokoro-82M Multi-Speaker Synthesis

Tested with `onnx-community/Kokoro-82M-v1.0-ONNX` (`WASM · q8 · 1t`, cached locally at `~89 MB` browser storage quota usage):

- Explicit consent gate + model cache reuse (`"Model cached locally"` → `"Start Voice Studio (Cached)"`). — **VERIFIED**
- Single-voice generation (`"Hello from FreeTextToSpeech Web."` → `0:02 · 24 kHz Mono WAV`). — **VERIFIED**
- **3-speaker conversation (`Bella → Michael → Bella`):**
  - P1 (`af_bella`): `"I waited for you all evening. You could have at least called."` → **`0:03`** (`Regenerate`, waveform, `Download WAV`)
  - P2 (`am_michael`): `"I was busy. I didn't think it was such a big deal."` → **`0:04`** (`Regenerate`, waveform, `Download WAV`)
  - P3 (`af_bella`): `"It mattered to me."` → **`0:01`** (`Regenerate`, waveform, `Download WAV`)
  - Full Narration Export: **`0:10 · 24 kHz Mono WAV`** (waveform + `Download WAV`) — **VERIFIED**
- Partial regeneration (regenerated P2 only): P1 (`0:03`), P3 (`0:01`), and Full Narration Export (`0:10`) remained intact. — **VERIFIED**
- Real WebGPU acceleration, offline airplane-mode synthesis after caching, and 7-day IndexedDB expiry wait period: **IMPLEMENTED BUT UNVERIFIED** in this environment.

## Phase 4 — Responsive Layout Sweep (`/studio/`)

| Width | Layout Width | Horizontal Scroll Delta | Overflowing Controls | Status |
| --- | --- | --- | --- | --- |
| 320px | 305px | 0 | None | VERIFIED |
| 375px | 360px | 0 | None | VERIFIED |
| 390px | 375px | 0 | None | VERIFIED |
| 430px | 415px | 0 | None | VERIFIED |
| 768px | 753px | 0 | None | VERIFIED |
| 1024px | 1009px | 0 | None | VERIFIED |
| 1440px | 1425px | 0 | None | VERIFIED |
| 1920px | 1905px | 0 | None | VERIFIED |

## Untested Physical Devices & Other Engines

Physical Android, iPhone, iPad, Mac (Safari/Chrome), Linux, ChromeOS, and Firefox desktop testing has **not** been performed in this build environment. Only local Windows Chromium automation and Edge headless Lighthouse were executed.

## Desktop Release Links (HTTP HEAD)

All 6 official `FreeTextToSpeech v1.4.0` GitHub URLs returned `HTTP 200` (release tag, Setup `.exe`, Portable `.exe`, Demo `.mp4`, `Windows-SHA256.txt`, Issues). — **VERIFIED**
