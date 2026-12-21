import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Download, ExternalLink, Minus } from 'lucide-react';
import { VoicePlayground } from './VoicePlayground';
import { SITE_CONFIG } from '../config/site';
import { trackEvent } from '../utils/analytics';

const MATRIX = [
  { feature: 'Platforms', web: 'Android, iOS, macOS, Windows, Linux, ChromeOS', desktop: 'Windows 11 x64' },
  { feature: 'Installation', web: 'None (optional PWA install)', desktop: 'Installer (~84 MB) or Portable (~84 MB)' },
  { feature: 'Instant browser voices', web: 'Yes (zero download)', desktop: 'Uses local neural engines' },
  { feature: 'Kokoro-82M (28 English voices)', web: 'Yes, in-browser (WebGPU / WASM)', desktop: 'Yes, Python + CUDA/CPU (~30.6× RT on RTX 3050)' },
  { feature: 'Chatterbox Turbo & Expressive', web: 'Not available in browser', desktop: 'Yes (optional on-demand download)' },
  { feature: 'Qwen3-TTS & Voice Design', web: 'Not available in browser', desktop: 'Yes (optional on-demand download)' },
  { feature: 'Authorized voice cloning', web: 'Not available in browser', desktop: 'Yes (Chatterbox & Qwen3 Base)' },
  { feature: 'Emotion profiles', web: '9 heuristic pacing/pause presets', desktop: '18 profiles (+ Turbo handoff on Kokoro)' },
  { feature: 'MP4 video narration & mixing', web: 'Not available in browser', desktop: 'Yes (AI Voice Director)' },
  { feature: 'Audio export formats', web: 'Lossless WAV (AI Voice mode)', desktop: 'WAV & MP3 (-16 LUFS)' },
  { feature: 'Generation history retention', web: '7 days in IndexedDB (opt-in)', desktop: '7 days (files stay on disk)' },
  { feature: 'Cost & license', web: 'Free · MIT code', desktop: 'Free · MIT code' },
];

export const DesktopStudioPanel: React.FC<{ lightMode: boolean; osFamily: string; deviceCategory: string }> = ({
  lightMode,
  osFamily,
  deviceCategory,
}) => {
  const card = lightMode ? 'border-slate-200 bg-white text-slate-900' : 'border-line-strong bg-bg-secondary/90 text-ink-primary';
  const muted = lightMode ? 'text-slate-600' : 'text-ink-secondary';

  return (
    <div className="space-y-6">
      <div className={`rounded-2xl border p-6 sm:p-8 ${card}`}>
        <div className="flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-accent-cyan">
              Windows 11 x64 · v1.4.1 · MIT
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">FreeTextToSpeech Desktop Studio</h2>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>
              For extended narration, optional Chatterbox Turbo/Expressive and Qwen3-TTS models, authorized voice
              cloning, 18 emotion profiles, MP3 export, and narrated MP4 video mixing directly on Windows.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/download"
              onClick={() =>
                trackEvent('desktop_download_clicked', {
                  voice_mode: 'desktop',
                  os_family: osFamily,
                  device_category: deviceCategory,
                  source_location: 'studio_desktop_tab',
                })
              }
              className="btn-primary"
            >
              <Download className="h-4 w-4" />
              Download for Windows
            </Link>
            <a
              href={SITE_CONFIG.voxstudio.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackEvent('github_clicked', {
                  voice_mode: 'desktop',
                  source_location: 'studio_desktop_tab',
                })
              }
              className={lightMode ? 'inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50' : 'btn-secondary'}
            >
              GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto rounded-xl border border-line-subtle">
          <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
            <thead>
              <tr className={`border-b border-line-subtle font-mono text-[10px] uppercase tracking-wider ${muted}`}>
                <th className="px-4 py-3">Capability</th>
                <th className="px-4 py-3 text-accent-violet">FreeTextToSpeech Web</th>
                <th className="px-4 py-3 text-accent-cyan">FreeTextToSpeech Desktop</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {MATRIX.map((row) => (
                <tr key={row.feature}>
                  <td className="px-4 py-3 font-medium">{row.feature}</td>
                  <td className={`px-4 py-3 ${muted}`}>
                    <span className="inline-flex items-start gap-1.5">
                      {row.web.startsWith('Not ') ? (
                        <Minus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      ) : (
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-success" />
                      )}
                      <span>{row.web}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-start gap-1.5">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-cyan" />
                      <span>{row.desktop}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Genuine Desktop Emotional Demos */}
      <div>
        <div className="mb-3">
          <h3 className="font-display text-xl font-bold">Genuine Desktop Studio Demos</h3>
          <p className={`text-xs ${muted}`}>
            Pre-generated using FreeTextToSpeech Desktop (Kokoro presets with Chatterbox Turbo for The Empty Chair, and
            Kokoro-82M + local DSP tone for Heart emotion clips).
          </p>
        </div>
        <VoicePlayground compact />
      </div>
    </div>
  );
};
