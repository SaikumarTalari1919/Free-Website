import { Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Sparkles, Sun, Volume2 } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { FreeTextToSpeechMark } from '../components/BrandMark';
import { InstallPwaButton } from '../components/InstallPwaButton';
import { InstantVoicePanel } from '../components/InstantVoicePanel';
import { AiVoiceStudioPanel } from '../components/AiVoiceStudioPanel';
import { DesktopStudioPanel } from '../components/DesktopStudioPanel';
import { detectDeviceCapabilities, type DeviceCapabilities } from '../utils/deviceCapabilities';
import { observeView, trackEvent } from '../utils/analytics';

const webSchema = [{
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'FreeTextToSpeech Web',
  applicationCategory: 'MultimediaApplication',
  operatingSystem: 'Any',
  browserRequirements: 'JavaScript and Web Speech API or WebAssembly on a compatible device',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
}];

type StudioMode = 'instant' | 'ai' | 'desktop';

export const StudioPage: React.FC = () => {
  // Default to Instant Voice so new visitors can try immediately without downloading anything.
  const [mode, setMode] = useState<StudioMode>('instant');
  const [lightMode, setLightMode] = useState(false);
  const [capabilities, setCapabilities] = useState<DeviceCapabilities | null>(null);

  useEffect(() => {
    let active = true;
    detectDeviceCapabilities().then((caps) => {
      if (!active) return;
      setCapabilities(caps);

    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => observeView(() => {
    const params = { voice_mode: mode, device_category: capabilities?.deviceCategory, os_family: capabilities?.osFamily };
    trackEvent('studio_opened', params, 'studio_opened_session');
    if (mode === 'ai') trackEvent('ai_studio_opened', params, 'ai_studio_opened_session');
  }), [mode, capabilities]);

  const surfaceClass = lightMode
    ? 'bg-slate-100 text-slate-900 min-h-[calc(100vh-4rem)]'
    : 'bg-bg-primary text-ink-primary min-h-[calc(100vh-4rem)]';

  return (
    <div className={surfaceClass}>
      <SeoHead
        title="Free Text to Speech Online – AI Voice Generator | FreeTextToSpeech"
        description="Turn text into speech online without signing up. Preview device voices instantly or download Kokoro to make multi-speaker WAV files locally in your browser."
        structuredData={webSchema}
        path="/studio"
      />

      <div className="container-page pt-8 pb-20 sm:pt-12">
        {/* Studio Header */}
        <div className="flex flex-col gap-5 border-b border-line-subtle pb-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <FreeTextToSpeechMark className="h-11 w-11 shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold tracking-tight sm:text-3xl">FreeTextToSpeech Web</h1>
                <span className="rounded-full bg-accent-success/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-accent-success">
                  Free · No API Key
                </span>
              </div>
              <p className={`mt-1 text-xs sm:text-sm ${lightMode ? 'text-slate-600' : 'text-ink-secondary'}`}>
                Free text to speech in your browser. Try a device voice now or choose AI Voice for WAV downloads.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <InstallPwaButton />
            <button
              type="button"
              onClick={() => setLightMode((v) => !v)}
              aria-label={lightMode ? 'Switch to dark mode' : 'Switch to light mode'}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                lightMode
                  ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  : 'border-line-subtle bg-bg-elevated text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {lightMode ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Three-Mode Switcher */}
        <div
          role="tablist"
          aria-label="Voice generation mode"
          className={`mt-6 grid gap-2 rounded-2xl border p-1.5 sm:grid-cols-3 ${
            lightMode ? 'border-slate-200 bg-white' : 'border-line-subtle bg-bg-secondary'
          }`}
        >
          {[
            {
              id: 'instant' as const,
              label: 'Instant Voice',
              sub: 'Zero download · Web Speech API',
              icon: Volume2,
            },
            {
              id: 'ai' as const,
              label: 'AI Voice',
              sub: 'Local Kokoro-82M · WAV export',
              icon: Sparkles,
            },
            {
              id: 'desktop' as const,
              label: 'Desktop Studio',
              sub: 'Windows app · Full models',
              icon: Monitor,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-left transition-all ${
                  active
                    ? 'bg-accent-purple text-white shadow-sm'
                    : lightMode
                      ? 'text-slate-700 hover:bg-slate-100'
                      : 'text-ink-secondary hover:bg-white/5 hover:text-ink-primary'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold">{tab.label}</div>
                  <div className={`truncate text-[11px] ${active ? 'text-white/85' : 'text-ink-muted'}`}>
                    {tab.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Mode Content */}
        <div className="mt-6">
          {mode === 'instant' && (
            <InstantVoicePanel
              lightMode={lightMode}
              onSwitchToAi={() => setMode('ai')}
              osFamily={capabilities?.osFamily ?? 'Other'}
              deviceCategory={capabilities?.deviceCategory ?? 'desktop'}
            />
          )}
          {mode === 'ai' && <AiVoiceStudioPanel capabilities={capabilities} lightMode={lightMode} />}
          {mode === 'desktop' && (
            <DesktopStudioPanel
              lightMode={lightMode}
              osFamily={capabilities?.osFamily ?? 'Other'}
              deviceCategory={capabilities?.deviceCategory ?? 'desktop'}
            />
          )}
        </div>
        <section aria-labelledby="voice-guide" className="mt-10 border-t border-line-subtle pt-6 text-sm leading-relaxed">
          <h2 id="voice-guide" className="mb-4 font-display text-xl font-bold">How to turn text into speech online</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div><h3 className="mb-2 font-semibold">Listen without a model download</h3>
              <p>Paste a sentence in Instant Voice, pick a device voice and press Speak now. No sign-up is required. Some voices use an online speech service. Instant Voice plays audio without saving a file.</p></div>
            <div><h3 className="mb-2 font-semibold">Download a WAV file</h3>
              <p>Choose AI Voice and start the Kokoro download. On a phone, try Low-Memory mode and a short paragraph first. Once ready, generate your line and choose Download WAV. Processing runs on your device.</p></div>
            <div><h3 className="mb-2 font-semibold">Create a two-person voice-over</h3>
              <p>In AI Voice, put each speaker’s lines in separate paragraphs. Assign a different voice to each person, then generate the full script. You can redo one line at a time.</p></div>
          </div>
          <p className="mt-5"><Link className="underline" to="/samples/">Hear voice samples</Link> or <Link className="underline" to="/download/">get the Windows editor for MP3 export</Link>.</p>
        </section>
      </div>
    </div>
  );
};
