# FREE — Official Website


**Previously known as VoxStudio. The project has been renamed to FreeTextToSpeech. Existing screenshots and demonstration videos may still display the original branding.**


Static, zero-backend product website for **FREE** and its flagship local AI voice studio, **FreeTextToSpeech**.

- Live target URL: `https://saikumartalari1919.github.io/Free-Website/`
- Flagship product: [FreeTextToSpeech](https://github.com/SaikumarTalari1919/FreeTextToSpeech) (v1.4.1, Windows 11 x64, MIT)
- Hosting: GitHub Pages (100% free, zero paid services)

## Features

- **FreeTextToSpeech Web (`/studio`):** Free, browser-based studio with 3 modes:
  - **Instant Voice** (default): zero-download browser Web Speech API playback.
  - **AI Voice**: opt-in on-device Kokoro-82M (`onnx-community/Kokoro-82M-v1.0-ONNX`) running in a Web Worker (WebGPU or single-thread WASM q8 fallback) with multi-paragraph editing, 9 heuristic delivery presets, lossless WAV export, mobile share, and 7-day opt-in IndexedDB history.
  - **Desktop Studio**: honest comparison with FreeTextToSpeech Desktop for Windows 11 x64 plus genuine emotional demos.
- **Installable PWA:** Web app manifest, official FreeTextToSpeech PNG icons, service worker offline shell, and Android / iOS / Mac Safari Add to Dock guides.
- **Optional consent-based GA4 analytics:** Disabled by default unless `VITE_GA_MEASUREMENT_ID` is configured and the visitor opts in. See [ANALYTICS_SETUP.md](./ANALYTICS_SETUP.md) and [ADOPTION_REPORT.md](./ADOPTION_REPORT.md).
- **Documentation:** [Web Installation](./docs/WEB_INSTALLATION.md) · [Browser Compatibility](./docs/BROWSER_COMPATIBILITY.md) · [Architecture](./docs/ARCHITECTURE.md) · [Troubleshooting](./docs/TROUBLESHOOTING.md) · [Contributing](./docs/CONTRIBUTING.md) · [Third-Party Notices](./docs/THIRD_PARTY_NOTICES.md).
- Self-hosted typography (`Space Grotesk`, `Inter`, `JetBrains Mono`) via `@fontsource` — zero external font requests.
- Real FreeTextToSpeech desktop screenshots (`public/media/images/`), release demo video (`public/media/voxstudio-demo.mp4`), and pre-generated audio clips (`public/media/samples/`).
- Interactive voice playground with Web Audio API waveform visualization for:
  - **The Empty Chair** two-speaker dialogue (`empty-chair.mp3` / `.wav`)
  - 8 Kokoro-82M starter voices (`Heart`, `Bella`, `Michael`, `Emma`, `George`, `Nicole`, `Sarah`, `Daniel`)
  - 10 emotion comparison clips on `Heart` using the same sentence
- Interactive **Model Recommender** (local transparent rules, zero data transmitted).
- Fair **Cost & Privacy** comparison and subscription estimator (`USD`, `INR`, `EUR`, `GBP`).
- Live public GitHub API integration for repository stats, latest release links, commits, and contributors — with verified `v1.4.1` fallbacks.
- 13 fully designed pages with generated static route HTML entry points for SEO and GitHub Pages compatibility.
- Opt-in usage analytics, zero API keys.

## Local Development

```bash
npm install
npm run dev
```

## Checks & Production Build

```bash
npm run typecheck
npm run lint
npm run build
npm run preview
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for GitHub Pages and custom domain instructions.

## License

Website source code is licensed under the MIT License. FreeTextToSpeech and referenced third-party models retain their respective upstream licenses.
