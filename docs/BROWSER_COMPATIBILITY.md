# Browser Compatibility

FreeTextToSpeech Web uses **capability detection** (WebGPU adapter check, WebAssembly, `crossOriginIsolated`, `deviceMemory`, storage estimate, and Web Speech API) rather than relying solely on browser names.

| Platform / Browser | Instant Voice (Web Speech API) | AI Voice (Kokoro-82M WASM q8) | AI Voice (WebGPU fp32) | WAV Export | PWA Install |
| --- | --- | --- | --- | --- | --- |
| Windows — Chrome / Edge | Supported | Supported | Supported on capable GPUs | Supported | Native prompt |
| macOS (Apple Silicon / Intel) — Chrome / Edge | Supported | Supported | Supported on capable GPUs | Supported | Native prompt |
| macOS — Safari | Supported | Supported (single-thread WASM) | Experimental / falls back | Supported | File → Add to Dock |
| Linux — Chrome / Chromium | Supported (if OS voices exist) | Supported | Hardware dependent | Supported | Native prompt |
| ChromeOS — Chrome | Supported | Supported (RAM dependent) | Hardware dependent | Supported | Native prompt |
| Android — Chrome / Edge | Supported | RAM dependent (~88 MB model) | Limited; falls back to WASM | Supported + Share | Install app |
| iPhone / iPad — Safari | Supported | Memory-sensitive; short scripts | Falls back to WASM | Supported + Share | Add to Home Screen |
| Firefox (Desktop) | Supported (OS dependent) | Supported (single-thread WASM) | Limited; falls back to WASM | Supported | Manual bookmark |

## Important Notes

- Static hosts like GitHub Pages do not send `COOP`/`COEP` cross-origin isolation headers by default, so WebAssembly automatically runs in safe **single-thread mode** (`numThreads = 1`).
- Mobile Safari aggressively reclaims tab memory. Use **Low-Memory mode** and shorter paragraphs if running AI Voice on a phone.
- **Physical device verification status:** This project was verified via local Chromium automation and production builds. Physical Android, iPhone, and Mac hardware testing has not been performed in this build environment and should be validated by community testers.
