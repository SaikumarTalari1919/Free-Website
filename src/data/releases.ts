export interface ReleaseEntry {
  version: string;
  tag: string;
  date: string;
  summary: string;
  highlights: string[];
  releaseUrl: string;
  sourceOnly?: boolean;
}

export const RELEASE_HISTORY: ReleaseEntry[] = [
  {
    version: '1.4.1',
    tag: 'v1.4.1',
    date: 'December 21, 2026',
    summary:
      'Guided Windows setup wizard, hardware detection, automatic speech tool installation, Home tutorial, and on-demand optional engine management.',
    highlights: [
      'Introduced guided Windows setup with processor, NVIDIA GPU, RAM, and storage detection.',
      'Automatic CPU or NVIDIA speech tools installation (uv, Python, FFmpeg, language data, audio libraries) plus starter Kokoro-82M voice download after user consent.',
      'Added a Home tutorial, model recommendations based on PC specs, and the editable "The Empty Chair" two-speaker dialogue example.',
      'Model Manager now prepares Chatterbox and Qwen3 dependencies on demand, with retry support for interrupted installations.',
      'New Chatterbox Nano installations are unavailable because the packaged Chatterbox version lacks Nano support.',
      'Added independent tests covering cancellation, failed environments, incomplete models, and first launch.',
    ],
    releaseUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/tag/v1.4.1',
  },
  {
    version: '1.3.0',
    tag: 'v1.3.0',
    date: 'December 21, 2026',
    summary:
      'Paragraph-level playback, 18 emotion delivery profiles, individual WAV/MP3 clip downloads, and 7-day generation history expiration.',
    highlights: [
      'Play, pause, resume, or regenerate an individual paragraph without rendering the entire script again.',
      'Added 18 emotion profiles; the editor applies compatible controls automatically and can hand off expressive Kokoro lines to locally installed Chatterbox Turbo.',
      'Download individual paragraph WAV or MP3 clips directly from the editor.',
      'Generation History entries now expire after seven days while projects, voice samples, cached audio, and exports remain on disk.',
    ],
    releaseUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases/tag/v1.3.0',
    sourceOnly: true,
  },
  {
    version: '1.2',
    tag: 'v1.2',
    date: 'Earlier release',
    summary:
      'Added optional ChatGPT casting through Codex CLI sign-in and a local MCP bridge for voice selection, narration, and MP4 video export.',
    highlights: [
      'Optional ChatGPT mode in AI Voice Director using the official local Codex CLI session.',
      'Local MCP bridge exposing six tools to compatible Codex workflows on the same Windows PC.',
    ],
    releaseUrl: 'https://github.com/SaikumarTalari1919/FreeTextToSpeech/releases',
    sourceOnly: true,
  },
];
