import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Info, Pause, Play, Sparkles, Square, Volume2 } from 'lucide-react';
import { bucketInputLength, trackEvent } from '../utils/analytics';

interface InstantVoicePanelProps {
  lightMode: boolean;
  onSwitchToAi: () => void;
  osFamily: string;
  deviceCategory: string;
}

export const InstantVoicePanel: React.FC<InstantVoicePanelProps> = ({
  lightMode,
  onSwitchToAi,
  osFamily,
  deviceCategory,
}) => {
  const [supported, setSupported] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState('');
  const [text, setText] = useState(
    'Welcome to FreeTextToSpeech Web. Type or paste any line here and tap Speak for instant playback using your device voice — no download required.'
  );
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSupported(false);
      return;
    }

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      const sorted = [...list].sort((a, b) => {
        const aEn = a.lang.toLowerCase().startsWith('en') ? 0 : 1;
        const bEn = b.lang.toLowerCase().startsWith('en') ? 0 : 1;
        if (aEn !== bEn) return aEn - bEn;
        return a.name.localeCompare(b.name);
      });
      setVoices(sorted);
      setSelectedVoiceUri((prev) => {
        if (prev && sorted.some((v) => v.voiceURI === prev)) return prev;
        const preferred = sorted.find((v) => v.default) ?? sorted[0];
        return preferred?.voiceURI ?? '';
      });
    };

    loadVoices();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    } else {
      synth.onvoiceschanged = loadVoices;
    }
    // Retry briefly for browsers that populate voices asynchronously without firing early
    const retryTimer = window.setTimeout(loadVoices, 600);

    return () => {
      window.clearTimeout(retryTimer);
      synth.cancel();
      if (typeof synth.removeEventListener === 'function') {
        synth.removeEventListener('voiceschanged', loadVoices);
      } else {
        synth.onvoiceschanged = null;
      }
    };
  }, []);

  const selectedVoice = voices.find((v) => v.voiceURI === selectedVoiceUri);
  const usesNetworkService = selectedVoice ? !selectedVoice.localService : false;

  const handleSpeak = () => {
    if (!supported) return;
    setErrorMsg(null);
    const trimmed = text.trim();
    if (!trimmed) {
      setErrorMsg('Enter some text before tapping Speak.');
      return;
    }

    const synth = window.speechSynthesis;
    synth.cancel();
    setIsPaused(false);

    const utterance = new SpeechSynthesisUtterance(trimmed);
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate;
    utterance.pitch = pitch;

    const lengthRange = bucketInputLength(trimmed.length);

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
      trackEvent('instant_voice_started', {
        voice_mode: 'instant',
        os_family: osFamily,
        device_category: deviceCategory,
        inference_engine: 'web_speech_api',
        input_length_range: lengthRange,
      });
    };
    utterance.onpause = () => {
      setIsPaused(true);
    };
    utterance.onresume = () => {
      setIsPaused(false);
    };
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setHasPlayedOnce(true);
      trackEvent('instant_voice_completed', {
        voice_mode: 'instant',
        os_family: osFamily,
        device_category: deviceCategory,
        inference_engine: 'web_speech_api',
        input_length_range: lengthRange,
        outcome: 'success',
      });
    };
    utterance.onerror = (ev) => {
      setIsSpeaking(false);
      setIsPaused(false);
      if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
        setErrorMsg('Device speech playback failed. Try another voice or switch to AI Voice.');
        trackEvent('instant_voice_failed', {
          voice_mode: 'instant',
          os_family: osFamily,
          device_category: deviceCategory,
          inference_engine: 'web_speech_api',
          outcome: 'failure',
          failure_category: 'web_speech_error',
        });
      }
    };

    try {
      synth.speak(utterance);
    } catch {
      setErrorMsg('Could not start speech synthesis. Tap Speak again or try AI Voice.');
    }
  };

  const handlePauseResume = () => {
    if (!supported || !isSpeaking) return;
    const synth = window.speechSynthesis;
    if (isPaused) {
      synth.resume();
      setIsPaused(false);
    } else {
      synth.pause();
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const panelClass = lightMode
    ? 'border-slate-200 bg-white text-slate-900 shadow-sm'
    : 'border-line-strong bg-bg-secondary/90 text-ink-primary shadow-card';
  const inputClass = lightMode
    ? 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'
    : 'border-line-strong bg-bg-primary/70 text-ink-primary placeholder:text-ink-muted';
  const mutedText = lightMode ? 'text-slate-600' : 'text-ink-secondary';

  return (
    <div className="space-y-5">
      <div className={`rounded-2xl border p-5 sm:p-7 ${panelClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-success/15 px-3 py-1 font-mono text-[11px] font-semibold text-accent-success">
              <Volume2 className="h-3.5 w-3.5" />
              Zero download · Instant playback
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold">Instant Voice</h2>
            <p className={`mt-1 text-sm ${mutedText}`}>
              Uses your browser’s built-in Web Speech API voices. No AI model is downloaded, and no account or API key is
              required.
            </p>
          </div>
          <span
            className={`rounded-lg border px-2.5 py-1 font-mono text-[10px] ${
              lightMode ? 'border-slate-200 text-slate-500' : 'border-line-subtle text-ink-muted'
            }`}
          >
            Audio export unavailable in this mode
          </span>
        </div>

        {!supported ? (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-accent-warning/40 bg-accent-warning/10 p-4 text-sm text-accent-warning">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              Your browser does not expose the Web Speech API. Switch to <strong>AI Voice</strong> to synthesize real
              local narration with Kokoro-82M.
            </div>
          </div>
        ) : (
          <>
            <div className="mt-5">
              <label htmlFor="instant-script" className={`mb-2 block text-xs font-semibold ${mutedText}`}>
                Script ({text.length} chars)
              </label>
              <textarea
                id="instant-script"
                rows={4}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type what you want your device voice to read aloud…"
                className={`w-full rounded-xl border p-3.5 text-sm leading-relaxed focus:border-accent-cyan focus:outline-none ${inputClass}`}
              />
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <div className="md:col-span-1">
                <label htmlFor="instant-voice" className={`mb-1.5 block text-xs font-semibold ${mutedText}`}>
                  Device Voice ({voices.length})
                </label>
                <select
                  id="instant-voice"
                  value={selectedVoiceUri}
                  onChange={(e) => setSelectedVoiceUri(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-xs focus:border-accent-cyan focus:outline-none ${inputClass}`}
                >
                  {voices.length === 0 && <option value="">Default system voice</option>}
                  {voices.map((v) => (
                    <option key={v.voiceURI} value={v.voiceURI}>
                      {v.name} ({v.lang}){v.localService ? '' : ' · online'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="instant-speed" className={`mb-1.5 flex justify-between text-xs font-semibold ${mutedText}`}>
                  <span>Speed</span>
                  <span className="font-mono">{rate.toFixed(2)}×</span>
                </label>
                <input
                  id="instant-speed"
                  type="range"
                  min={0.5}
                  max={2.0}
                  step={0.05}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="studio-slider mt-3 w-full"
                />
              </div>

              <div>
                <label htmlFor="instant-pitch" className={`mb-1.5 flex justify-between text-xs font-semibold ${mutedText}`}>
                  <span>Pitch</span>
                  <span className="font-mono">{pitch.toFixed(2)}</span>
                </label>
                <input
                  id="instant-pitch"
                  type="range"
                  min={0.5}
                  max={1.8}
                  step={0.05}
                  value={pitch}
                  onChange={(e) => setPitch(Number(e.target.value))}
                  className="studio-slider mt-3 w-full"
                />
              </div>
            </div>

            {usesNetworkService && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-accent-warning/35 bg-accent-warning/10 p-3 text-xs text-accent-warning">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  This selected browser voice is marked as a non-local service, so your browser/OS vendor may process
                  the text externally. Select a local device voice or switch to <strong>AI Voice (Kokoro local)</strong>{' '}
                  for fully on-device speech.
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-accent-danger/40 bg-accent-danger/10 p-3 text-xs text-accent-danger">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isSpeaking ? (
                <>
                  <button
                    type="button"
                    onClick={handlePauseResume}
                    className="btn-secondary h-11 !px-5"
                  >
                    {isPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
                    {isPaused ? 'Resume' : 'Pause'}
                  </button>
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent-danger px-6 text-sm font-semibold text-white"
                  >
                    <Square className="h-4 w-4 fill-current" />
                    Stop
                  </button>
                </>
              ) : (
                <button type="button" onClick={handleSpeak} className="btn-primary h-11 !px-6">
                  <Play className="h-4 w-4 fill-current" />
                  Speak now
                </button>
              )}

              <button
                type="button"
                onClick={onSwitchToAi}
                className={
                  lightMode
                    ? 'inline-flex h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:bg-slate-50'
                    : 'btn-secondary h-11'
                }
              >
                <Sparkles className="h-4 w-4 text-accent-violet" />
                Try AI Voice (WAV export)
              </button>
            </div>

            <p className={`mt-4 text-xs ${lightMode ? 'text-slate-500' : 'text-ink-muted'}`}>
              Instant Voice relies on browser Web Speech API synthesis. Audio file export is unavailable in this mode
              because browsers do not expose raw PCM audio from <code>speechSynthesis</code>.
            </p>
          </>
        )}
      </div>

      {/* Tasteful contextual message after playback */}
      {hasPlayedOnce && (
        <div
          className={`flex flex-col items-start justify-between gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center ${
            lightMode
              ? 'border-purple-200 bg-purple-50 text-slate-900'
              : 'border-accent-purple/40 bg-accent-purple/10 text-ink-primary'
          }`}
        >
          <p className="text-sm font-medium">
            Want more expressive narration? Try our free AI voices or download FreeTextToSpeech Desktop for advanced voice
            controls.
          </p>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={onSwitchToAi} className="btn-primary !px-4 !py-2 !text-xs">
              Try AI Voices
            </button>
            <Link
              to="/download"
              onClick={() => trackEvent('desktop_download_clicked', { voice_mode: 'instant', source_location: 'instant_upsell' })}
              className="btn-secondary !px-4 !py-2 !text-xs"
            >
              Desktop App
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
