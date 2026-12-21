export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'General' | 'Setup & Hardware' | 'Voices & Features' | 'Privacy & Legal';
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'is-free',
    category: 'General',
    question: 'Is FreeTextToSpeech really free?',
    answer:
      'Yes. FreeTextToSpeech is free and open-source software released under the MIT license. Local voice generation has no monthly subscription, character credits, or software fee. Third-party optional API usage (only if you choose API key mode in AI Voice Director) is billed separately by the provider.',
  },
  {
    id: 'api-key',
    category: 'General',
    question: 'Does it require an API key?',
    answer:
      'No. Local text-to-speech, paragraph editing, voice cloning, video narration using Local match, and WAV/MP3 export require no account and no API key. An API key is only needed if you intentionally select the separate API key mode inside AI Voice Director.',
  },
  {
    id: 'offline',
    category: 'Setup & Hardware',
    question: 'Can it work without internet?',
    answer:
      'Yes, after the initial setup. First launch needs an internet connection to download uv, Python, FFmpeg, language data, audio libraries, and the Kokoro-82M starter voices. Once installed, local voice generation works completely offline.',
  },
  {
    id: 'gpu-needed',
    category: 'Setup & Hardware',
    question: 'Do I need a graphics card?',
    answer:
      'No. Kokoro-82M runs on CPU-only PCs, though generation is slower than on a compatible NVIDIA GPU. Optional heavier engines such as Chatterbox Turbo (350M), Chatterbox Expressive (500M), and Qwen3-TTS 1.7B VoiceDesign benefit strongly from a dedicated NVIDIA GPU.',
  },
  {
    id: 'storage',
    category: 'Setup & Hardware',
    question: 'How much storage does it require?',
    answer:
      'Plan for approximately 6 GB of available space (temporary and installed files combined) for a CPU setup, or approximately 12 GB for an NVIDIA setup. The Kokoro-82M model weights themselves are about 0.36 GB; optional Chatterbox (~3.0–3.2 GB) and Qwen3 (~2.5–4.5 GB) models and their first-time engine environments use additional space.',
  },
  {
    id: 'manual-python',
    category: 'Setup & Hardware',
    question: 'Do I need to install Python manually?',
    answer:
      'No. Packaged Windows installer and portable builds handle everything through the guided first-launch setup wizard. After your consent, FreeTextToSpeech prepares its own private Python environment, FFmpeg, language data, and audio libraries automatically. Manual Python/Node/uv setup is only for developers building from source.',
  },
  {
    id: 'voice-cloning',
    category: 'Voices & Features',
    question: 'Is voice cloning supported?',
    answer:
      'Yes, via optional local engines: Chatterbox Turbo (350M), Chatterbox Expressive (500M), and Qwen3-TTS 0.6B Base. FreeTextToSpeech requires you to confirm authorization before saving a cloned voice profile—only clone your own voice or a voice you have explicit permission to use.',
  },
  {
    id: 'youtube',
    category: 'Voices & Features',
    question: 'Can I create YouTube voice-overs?',
    answer:
      'Yes. FreeTextToSpeech is built for creators producing essays, documentaries, tutorials, commentary, and narrated videos. Kokoro-82M provides 28 English voices normalized to -16 LUFS and handles long scripts via smart chunking and caching. You can also mix narration straight into MP4 videos locally.',
  },
  {
    id: 'multiple-characters',
    category: 'Voices & Features',
    question: 'Can I generate conversations between multiple characters?',
    answer:
      'Yes. Put each speaker’s line in its own paragraph inside Text to Speech, pick a different voice and emotion profile beside each paragraph number, and play or export individual lines or the full merged dialogue.',
  },
  {
    id: 'download-paragraphs',
    category: 'Voices & Features',
    question: 'Can I download individual paragraphs?',
    answer:
      'Yes. Each paragraph row includes direct WAV and MP3 export buttons alongside Play, Pause, Replay, and Regenerate controls—even before you render the whole script.',
  },
  {
    id: 'how-emotions-work',
    category: 'Voices & Features',
    question: 'How do emotions work?',
    answer:
      'Choose from 18 emotion profiles per paragraph. FreeTextToSpeech automatically applies compatible pacing, tone processing, and engine controls. For expressive Kokoro lines (sad, angry, crying, arrogant, fearful, whispering), it can use an installed Chatterbox Turbo model with a synthetic preset reference. Results vary by voice and engine; choosing Crying does not guarantee audible sobs.',
  },
  {
    id: 'chatgpt-support',
    category: 'Voices & Features',
    question: 'Does FreeTextToSpeech support ChatGPT?',
    answer:
      'Optionally. In AI Voice Director, Local match works fully offline. If you want AI-assisted casting, you can choose ChatGPT mode (which reuses your local Codex CLI session and allowance) or a separate billed API key mode. FreeTextToSpeech also includes a local MCP bridge for Codex on the same PC—it does not automatically connect to ChatGPT web or mobile.',
  },
  {
    id: 'storage-location',
    category: 'Privacy & Legal',
    question: 'Where are my recordings stored?',
    answer:
      'In your local FreeTextToSpeech data directory (projects database, cached audio segments, authorized voice samples, downloaded model weights, and exported WAV/MP3/MP4 files). Generation History entries expire automatically after seven days, while projects, voice samples, cached audio, and exports remain on disk.',
  },
  {
    id: 'script-uploaded',
    category: 'Privacy & Legal',
    question: 'Is my script uploaded anywhere?',
    answer:
      'Not during local narration. Your script stays on your PC. Only if you explicitly use optional cloud casting (ChatGPT via Codex or API key mode) does FreeTextToSpeech send the brief, script, timing, preset descriptions, and any stills you select. Full video, recordings, and cloned profiles remain local.',
  },
  {
    id: 'commercial-use',
    category: 'Privacy & Legal',
    question: 'Can I use generated audio commercially?',
    answer:
      'FreeTextToSpeech’s own source code is MIT-licensed, and model repositories such as Kokoro-82M (Apache-2.0), Chatterbox (MIT), and Qwen3-TTS (Apache-2.0) publish permissive licenses. However, you are responsible for checking the current terms of each model and dependency you download, obtaining explicit permission for any cloned voice, and labeling synthetic speech when sharing it.',
  },
  {
    id: 'unsigned-warning',
    category: 'Privacy & Legal',
    question: 'Why does Windows display an unsigned application warning?',
    answer:
      'Independent open-source releases do not currently carry a paid Windows code-signing certificate, so Windows may display an "unknown publisher" notice. Before running an executable, verify its SHA-256 hash against the published Windows-SHA256.txt checksum file on the GitHub release page.',
  },
  {
    id: 'mac-linux',
    category: 'Setup & Hardware',
    question: 'Is FreeTextToSpeech available for macOS or Linux?',
    answer:
      'Not currently. Official packaged releases and setup scripts target Windows 11 x64 only.',
  },
  {
    id: 'contribute',
    category: 'General',
    question: 'How can I contribute?',
    answer:
      'You can test the latest release on your hardware and open a feedback or bug issue, report generation timing on CPU or low-VRAM GPUs, test keyboard navigation, help improve recovery docs, or fork the repository and submit focused pull requests with tests.',
  },
];
