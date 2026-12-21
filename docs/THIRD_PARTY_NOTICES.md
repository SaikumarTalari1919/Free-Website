# Third-Party Notices & Model Licenses

Original website and FreeTextToSpeech Web source code is licensed under the **MIT License**. Third-party packages, fonts, and models retain their own upstream licenses:

| Component | License | Source / Notes |
| --- | --- | --- |
| React, React DOM, React Router | MIT | Meta / Remix Software |
| Vite, Tailwind CSS, Lucide React | MIT | Open-source UI/build tooling |
| Framer Motion | MIT | Motion animations |
| Space Grotesk, Inter, JetBrains Mono | SIL OFL 1.1 | Self-hosted via `@fontsource` |
| `kokoro-js` | Apache-2.0 | `https://www.npmjs.com/package/kokoro-js` |
| `@huggingface/transformers` | Apache-2.0 | Browser ONNX inference & caching |
| `onnxruntime-web` | MIT | WebAssembly / WebGPU runtime |
| `phonemizer` (`1.2.1`) | Apache-2.0 | Verified from `node_modules/phonemizer/package.json` |
| `onnx-community/Kokoro-82M-v1.0-ONNX` | Apache-2.0 (model weights) | `https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX` (fetched directly from Hugging Face at runtime after user consent; not bundled in `dist/`) |

Users remain responsible for complying with applicable licenses, laws, and ethical guidelines when sharing generated speech. Label synthetic audio when publishing.
