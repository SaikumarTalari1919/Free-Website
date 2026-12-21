import React, { useEffect, useRef, useState } from 'react';
import { Download, Pause, Play, RotateCcw, Share2 } from 'lucide-react';
import { formatDuration, shareAudioBlob, triggerBlobDownload } from '../utils/audioUtils';

interface StudioWaveformPlayerProps {
  blob: Blob | null;
  peaks: number[];
  durationSec: number;
  filename: string;
  title?: string;
  onDownload?: () => void;
  lightMode?: boolean;
  canShare?: boolean;
}

export const StudioWaveformPlayer: React.FC<StudioWaveformPlayerProps> = ({
  blob,
  peaks,
  durationSec,
  filename,
  title = 'FreeTextToSpeech narration',
  onDownload,
  lightMode = false,
  canShare = false,
}) => {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [actualDuration, setActualDuration] = useState(durationSec);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!blob) {
      setObjectUrl(null);
      setIsPlaying(false);
      setCurrentTime(0);
      return;
    }
    const url = URL.createObjectURL(blob);
    setObjectUrl(url);
    setActualDuration(durationSec);
    setCurrentTime(0);
    setIsPlaying(false);
    setErrorMsg(null);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [blob, durationSec]);

  if (!blob || !objectUrl) return null;

  const progress = actualDuration > 0 ? Math.min(1, currentTime / actualDuration) : 0;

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
      await audio.play();
      setIsPlaying(true);
    } catch {
      setErrorMsg('Playback blocked by browser. Tap Play again or download the WAV file.');
      setIsPlaying(false);
    }
  };

  const handleSeek = (ratio: number) => {
    const audio = audioRef.current;
    const target = Math.max(0, Math.min(actualDuration || 0, ratio * (actualDuration || 0)));
    if (audio) audio.currentTime = target;
    setCurrentTime(target);
  };

  const handleDownload = () => {
    triggerBlobDownload(blob, filename);
    onDownload?.();
  };

  const handleShare = async () => {
    const ok = await shareAudioBlob(blob, filename, title);
    if (ok) onDownload?.();
  };

  return (
    <div
      className={`rounded-2xl border p-4 ${
        lightMode ? 'border-slate-300 bg-slate-50 text-slate-900' : 'border-line-strong bg-bg-primary/75 text-ink-primary'
      }`}
    >
      <audio
        ref={audioRef}
        src={objectUrl}
        preload="metadata"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          if (Number.isFinite(e.currentTarget.duration) && e.currentTarget.duration > 0) {
            setActualDuration(e.currentTarget.duration);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      {/* Interactive waveform derived directly from real generated PCM samples */}
      <div
        role="slider"
        tabIndex={0}
        aria-label="Audio playback timeline"
        aria-valuemin={0}
        aria-valuemax={Math.round(actualDuration)}
        aria-valuenow={Math.round(currentTime)}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          handleSeek((e.clientX - rect.left) / Math.max(1, rect.width));
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') handleSeek(progress + 0.05);
          if (e.key === 'ArrowLeft') handleSeek(progress - 0.05);
        }}
        className={`flex h-16 cursor-pointer items-center gap-[2px] rounded-xl px-2.5 py-2 ${
          lightMode ? 'bg-slate-200/70' : 'bg-bg-secondary/90'
        }`}
      >
        {peaks.map((amp, i) => {
          const norm = i / Math.max(1, peaks.length - 1);
          const active = norm <= progress;
          return (
            <span
              key={i}
              style={{ height: `${Math.max(10, Math.round(amp * 100))}%` }}
              className={`flex-1 rounded-full transition-colors ${
                active
                  ? 'bg-gradient-to-t from-accent-purple to-accent-cyan'
                  : lightMode
                    ? 'bg-slate-400/50'
                    : 'bg-white/20'
              }`}
            />
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex h-10 min-w-[96px] items-center justify-center gap-1.5 rounded-xl bg-accent-purple px-4 text-xs font-semibold text-white transition-all hover:bg-[#936bff]"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            onClick={async () => {
              handleSeek(0);
              if (!isPlaying) await togglePlay();
            }}
            aria-label="Replay audio"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
              lightMode
                ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                : 'border-line-subtle bg-bg-elevated text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <span className={`ml-1 font-mono text-xs ${lightMode ? 'text-slate-600' : 'text-ink-muted'}`}>
            {formatDuration(currentTime)} / {formatDuration(actualDuration)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canShare && (
            <button
              type="button"
              onClick={handleShare}
              className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold ${
                lightMode
                  ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                  : 'border-line-subtle bg-bg-elevated text-ink-primary hover:border-line-strong'
              }`}
            >
              <Share2 className="h-3.5 w-3.5" />
              Share / Save
            </button>
          )}
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-accent-cyan px-4 text-xs font-semibold text-[#08090D] transition-all hover:brightness-110"
          >
            <Download className="h-3.5 w-3.5" />
            Download WAV
          </button>
        </div>
      </div>

      {errorMsg && <p className="mt-2 text-xs text-accent-danger">{errorMsg}</p>}
    </div>
  );
};
