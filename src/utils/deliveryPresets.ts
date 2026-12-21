export interface DeliveryPreset {
  id:
    | 'neutral'
    | 'calm'
    | 'happy'
    | 'sad'
    | 'angry'
    | 'excited'
    | 'serious'
    | 'dramatic'
    | 'storytelling';
  label: string;
  speedMult: number;
  pauseMult: number;
  gain: number;
  pitchHint: number; // Used only for Instant Voice Web Speech pitch approximation
  note: string;
}

/**
 * Honest heuristic delivery presets for Kokoro-82M (which does not offer native
 * unrestricted emotional acting). Preserves speaker identity and avoids fake SFX.
 */
export const DELIVERY_PRESETS: DeliveryPreset[] = [
  { id: 'neutral', label: 'Neutral', speedMult: 1.0, pauseMult: 1.0, gain: 1.0, pitchHint: 1.0, note: 'Default pacing and pauses.' },
  { id: 'calm', label: 'Calm', speedMult: 0.92, pauseMult: 1.25, gain: 0.96, pitchHint: 0.96, note: 'Slightly slower with relaxed pauses.' },
  { id: 'happy', label: 'Happy', speedMult: 1.05, pauseMult: 0.88, gain: 1.0, pitchHint: 1.08, note: 'Lightly brisker tempo and tighter pauses.' },
  { id: 'sad', label: 'Sad', speedMult: 0.87, pauseMult: 1.38, gain: 0.92, pitchHint: 0.92, note: 'Slower cadence and longer pauses (approximation).' },
  { id: 'angry', label: 'Angry', speedMult: 1.07, pauseMult: 0.82, gain: 1.02, pitchHint: 0.95, note: 'Firmer, faster pacing (approximation).' },
  { id: 'excited', label: 'Excited', speedMult: 1.11, pauseMult: 0.78, gain: 1.02, pitchHint: 1.12, note: 'Upbeat tempo and shorter breaks.' },
  { id: 'serious', label: 'Serious', speedMult: 0.94, pauseMult: 1.2, gain: 1.0, pitchHint: 0.93, note: 'Measured, grounded pacing.' },
  { id: 'dramatic', label: 'Dramatic', speedMult: 0.9, pauseMult: 1.4, gain: 1.02, pitchHint: 0.94, note: 'Deliberate phrasing with longer pauses.' },
  { id: 'storytelling', label: 'Storytelling', speedMult: 0.95, pauseMult: 1.28, gain: 1.0, pitchHint: 0.99, note: 'Balanced narrative cadence for long reads.' },
];

export function getDeliveryPreset(id: string): DeliveryPreset {
  return DELIVERY_PRESETS.find((p) => p.id === id) ?? DELIVERY_PRESETS[0];
}

export const USE_CASE_PRESETS = [
  { id: 'youtube', label: 'YouTube Narration', voiceId: 'af_heart', preset: 'storytelling', speed: 1.0, pause: 0.35, tip: 'Warm, clear pacing suited for explainers and essays.' },
  { id: 'storytelling', label: 'Storytelling', voiceId: 'bm_fable', preset: 'storytelling', speed: 0.96, pause: 0.45, tip: 'Unrushed delivery with breathing room between lines.' },
  { id: 'education', label: 'Educational Videos', voiceId: 'af_sarah', preset: 'neutral', speed: 0.98, pause: 0.35, tip: 'Neutral articulation ideal for tutorials and lessons.' },
  { id: 'documentary', label: 'Documentaries', voiceId: 'am_michael', preset: 'serious', speed: 0.95, pause: 0.45, tip: 'Steady host tone for history, tech, and deep dives.' },
  { id: 'audiobook', label: 'Audiobooks', voiceId: 'bf_emma', preset: 'calm', speed: 0.94, pause: 0.45, tip: 'Composed cadence designed for long listening sessions.' },
  { id: 'conversation', label: 'Conversations', voiceId: 'af_bella', preset: 'neutral', speed: 1.02, pause: 0.3, tip: 'Assign a second voice on the next paragraph for dialogue.' },
  { id: 'ads', label: 'Advertisements', voiceId: 'af_nova', preset: 'excited', speed: 1.06, pause: 0.25, tip: 'Punchy tempo for short product spots.' },
  { id: 'podcast', label: 'Podcasts', voiceId: 'af_alloy', preset: 'calm', speed: 1.0, pause: 0.35, tip: 'Balanced conversational flow for intros and outros.' },
  { id: 'shorts', label: 'Short-Form Videos', voiceId: 'am_puck', preset: 'excited', speed: 1.08, pause: 0.2, tip: 'Fast hook pacing for Reels, Shorts, and clips.' },
] as const;
