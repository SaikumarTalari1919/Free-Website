# Troubleshooting — FreeTextToSpeech Web

## AI Voice download stalls or fails
- Check your internet connection and verify `huggingface.co` is not blocked by a firewall or ad blocker.
- Make sure you have sufficient free browser storage (at least ~200 MB free for WASM q8 or ~500 MB+ for WebGPU fp32).
- Click **Retry Download**. If a partial cache seems corrupted, click **Remove cached model** first.

## Mobile tab crashes or reloads during generation
- Switch to **Low-Memory (WASM q8 sequential)** mode.
- Keep paragraphs short (1–2 sentences) and close other heavy browser tabs.
- Mobile Safari imposes strict memory limits; **Instant Voice** works immediately with zero memory overhead.

## WebGPU failed and switched to WASM
- This is expected on older GPUs, virtual machines, or browsers with partial WebGPU support. Compatibility mode (WASM q8) runs slower than WebGPU but works reliably across devices.

## No sound when tapping Play on iPhone/iPad
- Check the hardware Silent/Mute switch and media volume.
- Tap **Play** again directly (Safari requires a user gesture for audio playback). You can also tap **Share / Save** or **Download WAV** to play in Files.

## Instant Voice shows no export button
- Browsers do not expose raw PCM audio data from the Web Speech API (`speechSynthesis`). Switch to **AI Voice** for lossless WAV download.

## Offline mode isn't working yet
- Load `/studio/` once while online and complete the **AI Voice** download for each voice you want to use offline. Verify offline playback before relying on it without internet.
