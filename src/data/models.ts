export interface ModelSpec {
  id: string;
  name: string;
  shortName: string;
  family: 'Kokoro' | 'Chatterbox' | 'Qwen3-TTS';
  repoId: string;
  officialUrl: string;
  license: string;
  weightSizeGb: number;
  weightLabel: string;
  runtimeNote: string;
  vramRecommendedGb: number;
  ramRecommendedGb: number;
  cpuFriendly: boolean;
  presetVoices: boolean;
  voiceCloning: boolean;
  voiceDesign: boolean;
  paralinguisticTags: boolean;
  emotionMode: string;
  bestFor: string[];
  summary: string;
  benchmarkNote?: string;
}

export const MODELS: ModelSpec[] = [
  {
    id: 'kokoro-82m',
    name: 'Kokoro-82M',
    shortName: 'Kokoro-82M',
    family: 'Kokoro',
    repoId: 'hexgrad/Kokoro-82M',
    officialUrl: 'https://huggingface.co/hexgrad/Kokoro-82M',
    license: 'Apache-2.0',
    weightSizeGb: 0.36,
    weightLabel: '~0.36 GB',
    runtimeNote: 'Allow ~6 GB total on CPU or ~12 GB on NVIDIA setup including Python, FFmpeg, PyTorch, and temporary files.',
    vramRecommendedGb: 1.0,
    ramRecommendedGb: 2.0,
    cpuFriendly: true,
    presetVoices: true,
    voiceCloning: false,
    voiceDesign: false,
    paralinguisticTags: false,
    emotionMode: 'Local DSP tone (optional Turbo handoff for expressive lines)',
    bestFor: ['Everyday narration', 'YouTube videos', 'Long scripts (10 min – 2 hr)', 'CPU-only systems'],
    summary:
      'Ultra-lightweight 82M neural TTS with 28 English starter voices across American and British accents. Fast and reliable for everyday narration.',
    benchmarkNote: 'Earlier dev laptop test (RTX 3050 6 GB): ~30.6× real-time (~2 min for a 1-hour script).',
  },
  {
    id: 'chatterbox-turbo',
    name: 'Chatterbox Turbo (350M)',
    shortName: 'Chatterbox Turbo',
    family: 'Chatterbox',
    repoId: 'ResembleAI/chatterbox-turbo',
    officialUrl: 'https://huggingface.co/ResembleAI/chatterbox-turbo',
    license: 'MIT',
    weightSizeGb: 3.0,
    weightLabel: '~3.0 GB',
    runtimeNote: 'Uses the Chatterbox engine environment downloaded once on demand (several GB extra).',
    vramRecommendedGb: 3.2,
    ramRecommendedGb: 5.0,
    cpuFriendly: false,
    presetVoices: false,
    voiceCloning: true,
    voiceDesign: false,
    paralinguisticTags: true,
    emotionMode: 'Vocal cues ([laugh], [chuckle], [cough], [whisper]) + DSP tone',
    bestFor: ['Expressive dialogue', 'Authorized voice cloning', 'Supported vocal cues'],
    summary:
      'Low-latency 350M zero-shot cloning model supporting paralinguistic cues. Also powers expressive Kokoro lines when installed.',
    benchmarkNote: 'Earlier dev laptop test (RTX 3050 6 GB): ~1.55× real-time (25 chars/s).',
  },
  {
    id: 'chatterbox-expressive',
    name: 'Chatterbox Expressive (500M)',
    shortName: 'Chatterbox Expressive',
    family: 'Chatterbox',
    repoId: 'ResembleAI/chatterbox',
    officialUrl: 'https://huggingface.co/ResembleAI/chatterbox',
    license: 'MIT',
    weightSizeGb: 3.2,
    weightLabel: '~3.2 GB',
    runtimeNote: 'Shares the Chatterbox engine environment with Turbo.',
    vramRecommendedGb: 4.2,
    ramRecommendedGb: 6.5,
    cpuFriendly: false,
    presetVoices: false,
    voiceCloning: true,
    voiceDesign: false,
    paralinguisticTags: false,
    emotionMode: 'Native Exaggeration & CFG guidance controls',
    bestFor: ['Fine-grained expression controls', 'Authorized voice cloning', 'Dramatic passages'],
    summary:
      'Original 500M English storytelling and cloning model exposing native Exaggeration and Classifier-Free Guidance (CFG) controls.',
  },
  {
    id: 'qwen3-tts-0.6b-custom',
    name: 'Qwen3-TTS 0.6B CustomVoice',
    shortName: 'Qwen3 0.6B Custom',
    family: 'Qwen3-TTS',
    repoId: 'Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice',
    officialUrl: 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice',
    license: 'Apache-2.0',
    weightSizeGb: 2.5,
    weightLabel: '~2.5 GB',
    runtimeNote: 'Uses the Qwen3 engine environment downloaded once on demand (several GB extra).',
    vramRecommendedGb: 3.5,
    ramRecommendedGb: 6.0,
    cpuFriendly: true,
    presetVoices: true,
    voiceCloning: false,
    voiceDesign: false,
    paralinguisticTags: false,
    emotionMode: 'DSP tone processing (ignores free-form style prompts)',
    bestFor: ['Preset speakers (Ryan, Aiden, Vivian, Serena)', 'Short introductions', 'Character narration'],
    summary:
      'Built-in English preset speakers with consistent timbre for shorter hooks, character introductions, and product openers.',
    benchmarkNote: 'Earlier dev laptop test (RTX 3050 6 GB): ~0.39× real-time (best for short clips).',
  },
  {
    id: 'qwen3-tts-0.6b-base',
    name: 'Qwen3-TTS 0.6B Base',
    shortName: 'Qwen3 0.6B Base',
    family: 'Qwen3-TTS',
    repoId: 'Qwen/Qwen3-TTS-12Hz-0.6B-Base',
    officialUrl: 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base',
    license: 'Apache-2.0',
    weightSizeGb: 2.5,
    weightLabel: '~2.5 GB',
    runtimeNote: 'Shares the Qwen3 engine environment with CustomVoice.',
    vramRecommendedGb: 3.8,
    ramRecommendedGb: 6.0,
    cpuFriendly: true,
    presetVoices: false,
    voiceCloning: true,
    voiceDesign: false,
    paralinguisticTags: false,
    emotionMode: 'DSP tone processing with reference transcript conditioning',
    bestFor: ['Authorized voice matching', 'Short reference-matched passages'],
    summary:
      'Zero-shot voice matching model conditioned on an authorized 3–15 second reference clip and its transcript.',
  },
  {
    id: 'qwen3-tts-1.7b-design',
    name: 'Qwen3-TTS 1.7B VoiceDesign',
    shortName: 'Qwen3 1.7B Design',
    family: 'Qwen3-TTS',
    repoId: 'Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',
    officialUrl: 'https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign',
    license: 'Apache-2.0',
    weightSizeGb: 4.5,
    weightLabel: '~4.5 GB',
    runtimeNote: 'Shares the Qwen3 engine environment; uses FP16 + CPU offloading on 6 GB VRAM.',
    vramRecommendedGb: 5.5,
    ramRecommendedGb: 10.0,
    cpuFriendly: true,
    presetVoices: false,
    voiceCloning: false,
    voiceDesign: true,
    paralinguisticTags: false,
    emotionMode: 'Native natural-language voice & style instructions',
    bestFor: ['Original character voice design', 'Short dramatic scenes', 'Higher-memory PCs'],
    summary:
      'Describe an original voice in plain English and synthesize directly. More demanding on VRAM and memory; best suited for short scenes.',
  },
];

export const EMOTION_PROFILES = [
  { id: 'neutral', label: 'Neutral', note: 'Balanced baseline delivery without DSP coloring.' },
  { id: 'happy', label: 'Happy', note: 'Slightly brighter timbre and brisker pacing.' },
  { id: 'sad', label: 'Sad', note: 'Slower cadence, softer highs, and longer pauses.' },
  { id: 'angry', label: 'Angry', note: 'Firmer presence and tighter dynamics.' },
  { id: 'crying', label: 'Crying', note: 'Subdued, slow, uneven phrasing. Cannot guarantee audible sobs.' },
  { id: 'arrogant', label: 'Arrogant', note: 'Measured lower delivery with deliberate emphasis.' },
  { id: 'romantic', label: 'Romantic', note: 'Warm low-mids and gentle, unhurried phrasing.' },
  { id: 'excited', label: 'Excited', note: 'Energetic tempo with lifted upper presence.' },
  { id: 'fearful', label: 'Fearful', note: 'Tighter low end and tense rhythmic pacing.' },
  { id: 'suspenseful', label: 'Suspenseful', note: 'Measured pace with warmer bass and dramatic pauses.' },
  { id: 'dramatic', label: 'Dramatic', note: 'Full low-mid weight and broadcast compression.' },
  { id: 'whispering', label: 'Whispering', note: 'Soft breath-focused EQ attenuation (not true vocal whisper on DSP alone).' },
  { id: 'mysterious', label: 'Mysterious', note: 'Darker register with extended silence between phrases.' },
  { id: 'calm', label: 'Calm', note: 'Relaxed delivery with smooth high frequencies.' },
  { id: 'emotional', label: 'Emotional', note: 'Warm presence tuned for reflective lines.' },
  { id: 'serious', label: 'Serious', note: 'Grounded lower register with controlled dynamics.' },
  { id: 'cinematic', label: 'Cinematic', note: 'Trailer-inspired low warmth and punchy compression.' },
  { id: 'documentary', label: 'Documentary', note: 'Clean, steady broadcast narration curve.' },
] as const;

export type EmotionId = (typeof EMOTION_PROFILES)[number]['id'];
