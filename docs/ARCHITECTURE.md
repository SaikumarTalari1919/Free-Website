# Architecture — FreeTextToSpeech Web

## Overview

FreeTextToSpeech Web is a 100% static React + TypeScript + Vite site designed for free hosting on GitHub Pages (or Cloudflare Pages) with **zero backend servers, zero paid APIs, and zero API keys**.

```
src/
├── pages/
│   ├── StudioPage.tsx              # Three-mode hub: Instant Voice / AI Voice / Desktop Studio
│   └── ...                         # Marketing, download, docs, FAQ, privacy, open-source pages
├── components/
│   ├── InstantVoicePanel.tsx       # Mode 1: browser Web Speech API (zero download)
│   ├── AiVoiceStudioPanel.tsx      # Mode 2: Kokoro-82M local editor, history, voice picker
│   ├── DesktopStudioPanel.tsx      # Mode 3: Windows desktop comparison & real demos
│   ├── StudioWaveformPlayer.tsx    # Real PCM-derived waveform, playback, WAV download/share
│   ├── InstallPwaButton.tsx        # beforeinstallprompt + Android/iOS/Mac Safari guides
│   └── AnalyticsConsentBanner.tsx  # Opt-in GA4 consent banner (hidden if unset)
├── workers/
│   └── kokoro.worker.ts            # Dedicated ES Web Worker running kokoro-js + ONNX Runtime Web
└── utils/
    ├── deviceCapabilities.ts       # WebGPU, WASM, COOP/COEP, RAM, storage, OS detection
    ├── audioUtils.ts               # Sentence chunker, edge fades, limiter, 16-bit WAV encoder
    ├── deliveryPresets.ts          # 9 heuristic pacing/pause presets + 9 use-case presets
    ├── studioDb.ts                 # IndexedDB 7-day history + Cache Storage model cleanup
    └── analytics.ts                # Consent-based GA4 wrapper (coarse metadata only)
```

## Model & Caching Flow

1. User explicitly chooses **AI Voice**, reviews real model sizes (`~88 MB` WASM q8 or `~311 MB` WebGPU fp32), and clicks **Start Voice Studio**.
2. `kokoro.worker.ts` loads `onnx-community/Kokoro-82M-v1.0-ONNX` from Hugging Face CDN via `kokoro-js`.
3. `@huggingface/transformers` caches model files in browser Cache Storage (`transformers-cache`); `kokoro-js` caches individual voice `.bin` files (~0.5 MB each) in `kokoro-voices`.
4. After loading, the worker executes a tiny real synthesis verification (`"Ready."`) before reporting ready.
5. If WebGPU initialization or verification fails, it automatically falls back to WASM q8 single-thread mode.
6. Users can clear both caches anytime from the studio UI.

## Offline Shell (Service Worker)

`public/sw.js` caches same-origin app shell routes, hashed JS/CSS/font assets, and icons while leaving cross-origin Hugging Face downloads, GitHub API requests, and range-streamed MP4/MP3 media untouched.
