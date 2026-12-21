export interface ProductItem {
  id: string;
  name: string;
  tagline: string;
  category: string;
  status: 'available' | 'coming_soon' | 'beta';
  statusLabel: string;
  platform?: string;
  license?: string;
  version?: string;
  description: string;
  primaryAction?: { label: string; to: string };
  secondaryAction?: { label: string; to: string };
  highlights?: string[];
  accentColor: 'purple' | 'cyan';
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'voxstudio',
    name: 'FreeTextToSpeech',
    tagline: 'Local AI voice-over studio for Windows.',
    category: 'AI Voice Studio',
    status: 'available',
    statusLabel: 'Available',
    platform: 'Windows 11 x64',
    license: 'MIT',
    version: '1.4.1',
    description:
      'Generate voice-overs, assign multiple speakers, direct emotions paragraph by paragraph, narrate videos, and export WAV or MP3 locally on your PC. No subscription or API key needed for local narration.',
    primaryAction: { label: 'Download', to: '/download' },
    secondaryAction: { label: 'Learn More', to: '/freetexttospeech' },
    highlights: [
      '28 English starter voices (Kokoro-82M)',
      '18 emotion delivery profiles',
      'Paragraph-level edit, preview & export',
      'Optional Chatterbox & Qwen3 engines',
    ],
    accentColor: 'purple',
  },
  {
    id: 'freeplayer',
    name: 'FreePlayer',
    tagline: 'Upcoming media player project from FREE.',
    category: 'Media Player',
    status: 'coming_soon',
    statusLabel: 'Coming Soon',
    description:
      'A future media player project planned under the FREE software brand. Details, supported formats, and release timing will be published here once an official public release is available.',
    accentColor: 'cyan',
  },
];
