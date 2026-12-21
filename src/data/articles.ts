export interface GuideArticle {
  slug: string;
  title: string;
  excerpt: string;
  readingTime: string;
  category: string;
  published: string;
  keywords: string[];
  sections: { heading: string; paragraphs: string[]; list?: string[] }[];
}

export const GUIDE_ARTICLES: GuideArticle[] = [
  {
    slug: 'generate-ai-voice-overs-offline-windows',
    title: 'How to generate AI voice-overs offline on Windows',
    excerpt:
      'A practical walkthrough for setting up FreeTextToSpeech 1.4, installing Kokoro-82M locally, and exporting broadcast-ready narration with no subscription.',
    readingTime: '4 min read',
    category: 'Beginner Guide',
    published: 'December 21, 2026',
    keywords: ['offline AI voice generator', 'free voice-over software for Windows', 'Kokoro desktop application'],
    sections: [
      {
        heading: '1. Prepare your Windows 11 PC',
        paragraphs: [
          'Download either the FreeTextToSpeech 1.4.1 Windows Installer (recommended) or the Portable edition from the official GitHub release. Before running the executable, verify its SHA-256 checksum against Windows-SHA256.txt on the release page, since independent releases are currently unsigned.',
          'Make sure you have roughly 6 GB of free disk space for a CPU setup or around 12 GB for an NVIDIA GPU setup. First launch needs an internet connection so FreeTextToSpeech can fetch uv, Python, FFmpeg, language data, audio libraries, and the Kokoro-82M weights (~0.36 GB).',
        ],
      },
      {
        heading: '2. Run the guided first-launch setup',
        paragraphs: [
          'Open FreeTextToSpeech and review the detected processor, graphics card, memory, and free storage. Click "Install speech tools and Kokoro" and keep the app open while it prepares a private Python environment and verifies all 28 English starter voices.',
          'You never need to install Python, Node.js, or FFmpeg manually when using the packaged Windows build.',
        ],
      },
      {
        heading: '3. Draft, preview, and export offline',
        paragraphs: [
          'Once setup finishes, select Open studio and choose New Narration Script (or click Try the script on Home to load "The Empty Chair" example). Select a voice such as Heart, Bella, Michael, Emma, or George, and choose an emotion beside each paragraph.',
          'From this point on, you can disconnect from the internet and continue generating, previewing, and exporting WAV or MP3 files locally.',
        ],
        list: [
          'Use Kokoro-82M for long-form YouTube narration and CPU-only laptops.',
          'Edit one paragraph at a time—cached unchanged lines do not need to regenerate.',
          'Export lossless WAV for video editors or MP3 for quick sharing.',
        ],
      },
    ],
  },
  {
    slug: 'create-multi-character-dialogue-with-ai-voices',
    title: 'How to create multiple-character dialogue with AI voices',
    excerpt:
      'Direct two or more distinct speakers in the same script, tune emotion per line, and export individual clips without re-recording the whole conversation.',
    readingTime: '4 min read',
    category: 'Creative Workflow',
    published: 'December 21, 2026',
    keywords: ['AI voice generator with emotions', 'multi-speaker dialogue TTS', 'AI narration software'],
    sections: [
      {
        heading: 'Structure each speaker line as its own paragraph',
        paragraphs: [
          'In FreeTextToSpeech Text to Speech, every line of dialogue belongs in its own paragraph separated by a blank line. Each paragraph row exposes an independent speaker selector, emotion selector, playback button, and WAV/MP3 download controls.',
          'In the built-in "The Empty Chair" demo, Paragraph 1 uses Bella with the Crying profile while Paragraph 2 uses Michael with the Arrogant profile.',
        ],
      },
      {
        heading: 'Understand automatic emotion adjustment',
        paragraphs: [
          'When you pick an emotion beside a paragraph number, FreeTextToSpeech automatically applies compatible pacing, EQ, and engine parameters. Choosing the project default returns that paragraph to the global tone without touching any other lines.',
          'If you install Chatterbox Turbo (350M) through Model Manager, FreeTextToSpeech can hand off expressive Kokoro lines (sad, angry, crying, arrogant, fearful, whispering) to Turbo using a synthetic preset reference. Without Turbo, local audio processing adjusts delivery. Keep expectations realistic: emotional nuance depends on the voice and engine, and Crying cannot guarantee audible sobs.',
        ],
      },
      {
        heading: 'Iterate line by line',
        paragraphs: [
          'Instead of waiting for a full script to render again, click Play next to the single line you changed—for example, switching Michael from Arrogant to Calm—and export just that paragraph as WAV or MP3 for your video editor timeline.',
        ],
      },
    ],
  },
  {
    slug: 'choose-local-text-to-speech-model-for-your-pc',
    title: 'How to choose a local text-to-speech model for your PC',
    excerpt:
      'Compare Kokoro-82M, Chatterbox Turbo, Chatterbox Expressive, and the Qwen3-TTS family by storage, VRAM, speed, and creative use case.',
    readingTime: '5 min read',
    category: 'Technical Guide',
    published: 'December 21, 2026',
    keywords: ['open-source text-to-speech', 'Chatterbox TTS desktop application', 'local AI voice-over generator'],
    sections: [
      {
        heading: 'Start with Kokoro-82M for everyday speed',
        paragraphs: [
          'At roughly 0.36 GB of model weights, Kokoro-82M is the fastest and lightest option in FreeTextToSpeech. It ships with 28 English American and British starter voices, works on CPU-only PCs, and excels at 10-minute to 2-hour YouTube scripts and tutorials.',
          'On the development laptop (RTX 3050 6 GB), earlier tests measured Kokoro-82M at 30.6× real-time—roughly two minutes for a one-hour narration.',
        ],
      },
      {
        heading: 'Add Chatterbox for expressive dialogue and cloning',
        paragraphs: [
          'Chatterbox Turbo (350M, ~3.0 GB weights) adds zero-shot authorized voice cloning and paralinguistic vocal cues such as [laugh], [chuckle], and [cough]. In earlier RTX 3050 6 GB testing, it ran at 1.55× real-time.',
          'Chatterbox Expressive (500M, ~3.2 GB weights) exposes native Exaggeration and CFG guidance controls for more deliberate dramatic phrasing. Remember that the Chatterbox engine family downloads a separate Python environment on first install.',
        ],
      },
      {
        heading: 'Use Qwen3-TTS for short introductions or Voice Design',
        paragraphs: [
          'Qwen3-TTS 0.6B CustomVoice (~2.5 GB) offers built-in speakers (Ryan, Aiden, Vivian, Serena) with DSP tone processing and is best for short dramatic hooks. Qwen3-TTS 0.6B Base (~2.5 GB) matches an authorized 3–15 second reference clip with its transcript.',
          'Qwen3-TTS 1.7B VoiceDesign (~4.5 GB) lets you invent an original character voice from a plain-English description, using FP16 + CPU offloading on 6 GB VRAM. Close heavy GPU apps before running it.',
        ],
      },
    ],
  },
];
