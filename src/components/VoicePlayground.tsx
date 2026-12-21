import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DIALOGUE_SAMPLE,
  EMOTION_SAMPLES,
  VOICE_SAMPLES,
  type AudioSampleClip,
} from '../data/voices';
import { assetUrl } from '../config/site';
import { AudioWaveformCanvas } from './AudioWaveformCanvas';
import { trackEvent } from '../utils/analytics';

type PlaygroundTab = 'dialogue' | 'voices' | 'emotions';

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

export const VoicePlayground: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [tab, setTab] = useState<PlaygroundTab>('dialogue');
  const [selectedVoiceId, setSelectedVoiceId] = useState(VOICE_SAMPLES[0].id);
  const [selectedEmotionId, setSelectedEmotionId] = useState(EMOTION_SAMPLES[0].id);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(DIALOGUE_SAMPLE.duration);
  const [volume, setVolume] = useState(0.9);
  const [muted, setMuted] = useState(false);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const connectedRef = useRef(false);

  const activeClip: AudioSampleClip =
    tab === 'dialogue'
      ? DIALOGUE_SAMPLE
      : tab === 'voices'
        ? VOICE_SAMPLES.find((v) => v.id === selectedVoiceId) ?? VOICE_SAMPLES[0]
        : EMOTION_SAMPLES.find((e) => e.id === selectedEmotionId) ?? EMOTION_SAMPLES[0];

  const ensureAudioGraph = () => {
    const audio = audioRef.current;
    if (!audio || connectedRef.current) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaElementSource(audio);
      const node = ctx.createAnalyser();
      node.fftSize = 128;
      node.smoothingTimeConstant = 0.78;
      source.connect(node);
      node.connect(ctx.destination);
      audioCtxRef.current = ctx;
      setAnalyser(node);
      connectedRef.current = true;
    } catch {
      // Proceed gracefully with standard HTMLAudioElement playback
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    setIsPlaying(false);
    setErrorMsg(null);
    setCurrentTime(0);
    setDuration(activeClip.duration);
  }, [activeClip.audioUrl, activeClip.duration]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = muted ? 0 : volume;
    }
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => undefined);
      }
    };
  }, []);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    setErrorMsg(null);

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    try {
      setIsLoading(true);
      ensureAudioGraph();
      if (audioCtxRef.current?.state === 'suspended') {
        await audioCtxRef.current.resume();
      }
      await audio.play();
      setIsPlaying(true);
      trackEvent('demo_played', { voice_mode: 'desktop', source_location: `playground_${tab}` });
    } catch {
      setErrorMsg('Unable to play this audio sample in your browser. Try downloading the clip instead.');
      setIsPlaying(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReplay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setCurrentTime(0);
    if (!isPlaying) {
      await togglePlay();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = val;
    }
    setCurrentTime(val);
  };

  const selectAndReset = (nextTab: PlaygroundTab, voiceId?: string, emoId?: string) => {
    setTab(nextTab);
    if (voiceId) setSelectedVoiceId(voiceId);
    if (emoId) setSelectedEmotionId(emoId);
  };

  const activeTurn =
    tab === 'dialogue' && activeClip.turns
      ? activeClip.turns.find((t) => currentTime >= t.start && currentTime < t.end) ?? activeClip.turns[0]
      : null;

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="surface-panel overflow-hidden border-line-strong">
      {/* Hidden real HTML5 audio element */}
      <audio
        ref={audioRef}
        src={assetUrl(activeClip.audioUrl)}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
            setDuration(e.currentTarget.duration);
          }
        }}
        onWaiting={() => setIsLoading(true)}
        onCanPlay={() => setIsLoading(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => {
          setIsLoading(false);
          setIsPlaying(false);
          setErrorMsg('Audio file could not be loaded.');
        }}
      />

      {/* Top Studio Header */}
      <div className="flex flex-col gap-4 border-b border-line-subtle bg-bg-primary/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Sample mode">
          {[
            { id: 'dialogue' as const, label: 'Two-Speaker Dialogue' },
            { id: 'voices' as const, label: '8 Starter Voices' },
            { id: 'emotions' as const, label: '10 Emotion Profiles' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => selectAndReset(item.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all sm:text-sm ${
                tab === item.id
                  ? 'bg-accent-purple text-ink-primary shadow-sm'
                  : 'border border-line-subtle bg-bg-elevated/60 text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-accent-cyan/25 bg-accent-cyan/10 px-3 py-1 font-mono text-[11px] text-accent-cyan">
          Pre-generated samples
        </span>
      </div>

      {/* Selector Strip */}
      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
        <div className={compact ? 'lg:col-span-5' : 'lg:col-span-5'}>
          {tab === 'dialogue' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-ink-primary">The Empty Chair</h3>
                <span className="font-mono text-[11px] text-ink-muted">16.9s dialogue</span>
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Genuine two-character demo synthesized locally in FreeTextToSpeech from Kokoro starter presets with Chatterbox
                Turbo.
              </p>

              <div className="space-y-2.5 pt-1">
                {DIALOGUE_SAMPLE.turns?.map((turn, idx) => {
                  const isActiveTurn = activeTurn?.speaker === turn.speaker && (isPlaying || currentTime > 0);
                  return (
                    <div
                      key={turn.speaker}
                      className={`rounded-xl border p-3.5 transition-all ${
                        isActiveTurn
                          ? 'border-accent-purple/70 bg-accent-purple/10'
                          : 'border-line-subtle bg-bg-primary/50'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-5 w-6 items-center justify-center rounded bg-accent-purple/20 font-mono text-[10px] font-semibold text-accent-violet">
                            P{idx + 1}
                          </span>
                          <span className="text-xs font-semibold text-ink-primary">{turn.speaker}</span>
                        </div>
                        <span className="rounded-full border border-line-subtle bg-bg-elevated px-2 py-0.5 font-mono text-[10px] text-accent-cyan">
                          {turn.emotion}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed text-ink-secondary">“{turn.text}”</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'voices' && (
            <div>
              <p className="mb-3 text-xs text-ink-secondary">
                Select one of 8 pre-generated Kokoro-82M starter voices (neutral delivery):
              </p>
              <div className="grid grid-cols-2 gap-2">
                {VOICE_SAMPLES.map((voice) => {
                  const active = selectedVoiceId === voice.id;
                  return (
                    <button
                      key={voice.id}
                      type="button"
                      onClick={() => setSelectedVoiceId(voice.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                        active
                          ? 'border-accent-purple bg-accent-purple/15 text-ink-primary'
                          : 'border-line-subtle bg-bg-primary/50 text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold">{voice.label}</span>
                        <span className="font-mono text-[10px] text-ink-muted">
                          {voice.accent === 'British' ? 'UK' : 'US'}
                        </span>
                      </div>
                      <span className="mt-0.5 block font-mono text-[10px] text-ink-muted">{voice.voiceId}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'emotions' && (
            <div>
              <p className="mb-3 text-xs text-ink-secondary">
                Compare 10 emotion profiles on <strong className="text-ink-primary">Heart</strong> using the same
                sentence (Kokoro-82M + local DSP tone):
              </p>
              <div className="grid grid-cols-2 gap-2">
                {EMOTION_SAMPLES.map((emo) => {
                  const active = selectedEmotionId === emo.id;
                  return (
                    <button
                      key={emo.id}
                      type="button"
                      onClick={() => setSelectedEmotionId(emo.id)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-all ${
                        active
                          ? 'border-accent-cyan/70 bg-accent-cyan/12 text-accent-cyan'
                          : 'border-line-subtle bg-bg-primary/50 text-ink-secondary hover:border-line-strong hover:text-ink-primary'
                      }`}
                    >
                      {emo.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Audio Deck */}
        <div className="flex flex-col justify-between rounded-2xl border border-line-subtle bg-bg-primary/70 p-5 lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent-violet">
                    Active Speaker
                  </span>
                  <span className="text-xs font-semibold text-ink-primary">
                    {activeTurn && tab === 'dialogue'
                      ? `${activeTurn.speaker} · ${activeTurn.emotion}`
                      : activeClip.speaker}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-ink-muted">{activeClip.engineLabel}</p>
              </div>
              <a
                href={assetUrl(activeClip.downloadUrl)}
                download={activeClip.downloadFilename}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle bg-bg-elevated/80 px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary"
              >
                <Download className="h-3.5 w-3.5" />
                Download {activeClip.downloadFilename.endsWith('.wav') ? 'WAV' : 'MP3'}
              </a>
            </div>

            {/* Waveform Visualizer */}
            <div className="mt-5 rounded-xl border border-line-subtle bg-bg-secondary/90 px-4 py-3">
              <AudioWaveformCanvas
                analyser={analyser}
                isPlaying={isPlaying}
                progress={progress}
                height={92}
                barCount={56}
              />
            </div>

            {/* Seek Timeline */}
            <div className="mt-4">
              <input
                type="range"
                min={0}
                max={duration || 1}
                step={0.05}
                value={Math.min(currentTime, duration || 1)}
                onChange={handleSeek}
                aria-label="Seek audio position"
                className="studio-slider w-full"
              />
              <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-ink-muted">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Playback Controls */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  disabled={isLoading}
                  className="inline-flex h-11 min-w-[116px] items-center justify-center gap-2 rounded-xl bg-accent-purple px-5 text-sm font-semibold text-white transition-all hover:bg-[#936bff] hover:shadow-glow disabled:opacity-70"
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" />
                  )}
                  <span>{isLoading ? 'Loading' : isPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  aria-label="Replay sample"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-line-subtle bg-bg-elevated text-ink-secondary transition-colors hover:border-line-strong hover:text-ink-primary"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                  className="text-ink-secondary hover:text-ink-primary"
                >
                  {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setVolume(next);
                    if (next > 0 && muted) setMuted(false);
                  }}
                  aria-label="Volume"
                  className="studio-slider w-24"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-accent-danger/40 bg-accent-danger/10 px-3.5 py-2.5 text-xs text-accent-danger">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Transcript & Note */}
            <div className="mt-5 rounded-xl border border-line-subtle bg-bg-secondary/60 p-4">
              <div className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                Transcript
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-ink-primary/95">
                {activeClip.transcript}
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">{activeClip.note}</p>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-start justify-between gap-3 border-t border-line-subtle pt-4 sm:flex-row sm:items-center">
            <p className="text-xs text-ink-muted">
              Static demo clips. Live voice generation runs locally inside the Windows app.
            </p>
            <Link to="/download" className="btn-secondary !px-4 !py-2 !text-xs">
              Create your own voice-over in FreeTextToSpeech
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
