import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Copy,
  Database,
  ExternalLink,
  HardDrive,
  History,
  Loader2,
  Lock,
  Mic2,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Trash2,
  WifiOff,
  X,
} from 'lucide-react';
import {
  PERFORMANCE_MODES,
  type DeviceCapabilities,
  type PerformanceModeId,
} from '../utils/deviceCapabilities';
import {
  computeRms,
  encodeWavBlob,
  estimateNarrationSeconds,
  extractWaveformPeaks,
  formatDuration,
  KOKORO_SAMPLE_RATE,
  mergeAudioSegments,
  normalizeAudio,
} from '../utils/audioUtils';
import { DELIVERY_PRESETS, getDeliveryPreset, USE_CASE_PRESETS } from '../utils/deliveryPresets';
import {
  checkModelCacheStatus,
  clearAllHistory,
  clearCachedModels,
  deleteHistoryEntry,
  listHistoryEntries,
  purgeExpiredHistory,
  saveHistoryEntry,
  type HistoryEntry,
} from '../utils/studioDb';
import { bucketAudioSec, bucketDurationMs, bucketInputLength, trackEvent } from '../utils/analytics';
import { StudioWaveformPlayer } from './StudioWaveformPlayer';
import { SITE_CONFIG } from '../config/site';
import type { WorkerRequest, WorkerResponse } from '../workers/kokoro.worker';

interface VoiceMeta {
  id: string;
  name: string;
  language: string;
  gender: string;
  traits?: string;
  overallGrade?: string;
}

interface ParagraphItem {
  id: string;
  text: string;
  voiceId: string;
  preset: string;
  samples?: Float32Array;
  wavBlob?: Blob;
  peaks?: number[];
  durationSec?: number;
  status: 'idle' | 'generating' | 'ready' | 'error';
  error?: string;
}

const DEFAULT_FALLBACK_VOICES: VoiceMeta[] = [
  { id: 'af_heart', name: 'Heart', language: 'en-us', gender: 'Female', overallGrade: 'A' },
  { id: 'af_bella', name: 'Bella', language: 'en-us', gender: 'Female', overallGrade: 'A-' },
  { id: 'am_michael', name: 'Michael', language: 'en-us', gender: 'Male', overallGrade: 'C+' },
  { id: 'bf_emma', name: 'Emma', language: 'en-gb', gender: 'Female', overallGrade: 'B-' },
  { id: 'bm_george', name: 'George', language: 'en-gb', gender: 'Male', overallGrade: 'C' },
  { id: 'af_nicole', name: 'Nicole', language: 'en-us', gender: 'Female', overallGrade: 'B-' },
  { id: 'af_sarah', name: 'Sarah', language: 'en-us', gender: 'Female', overallGrade: 'C+' },
  { id: 'bm_daniel', name: 'Daniel', language: 'en-gb', gender: 'Male', overallGrade: 'D' },
];

const EXAMPLE_DIALOGUE: Omit<ParagraphItem, 'id' | 'status'>[] = [
  {
    text: 'I saved you a seat in the front row. She kept looking for you, and I kept telling her you were coming.',
    voiceId: 'af_bella',
    preset: 'sad',
  },
  {
    text: 'I know I promised to be there. The meeting ran past seven, and I lost track of time.',
    voiceId: 'am_michael',
    preset: 'serious',
  },
];

function makeId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

interface AiVoiceStudioPanelProps {
  capabilities: DeviceCapabilities | null;
  lightMode: boolean;
}

export const AiVoiceStudioPanel: React.FC<AiVoiceStudioPanelProps> = ({ capabilities, lightMode }) => {
  const [selectedMode, setSelectedMode] = useState<PerformanceModeId>(capabilities?.recommendedMode ?? 'compatibility');
  const [engineState, setEngineState] = useState<'idle' | 'checking' | 'loading' | 'ready' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('Checking your device');
  const [downloadFiles, setDownloadFiles] = useState<Record<string, { loaded: number; total: number; progress: number }>>({});
  const [activeBackend, setActiveBackend] = useState<{ device: string; dtype: string; threads: number } | null>(null);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);
  const [engineError, setEngineError] = useState<string | null>(null);
  const [hasCachedModel, setHasCachedModel] = useState(false);

  const [voices, setVoices] = useState<VoiceMeta[]>(DEFAULT_FALLBACK_VOICES);
  const [paragraphs, setParagraphs] = useState<ParagraphItem[]>(() => [
    {
      id: makeId(),
      text: 'Welcome to FreeTextToSpeech Web. This audio is synthesized directly on your device using Kokoro-82M — completely free and private.',
      voiceId: 'af_heart',
      preset: 'neutral',
      status: 'idle',
    },
  ]);
  const [speed, setSpeed] = useState(1.0);
  const [pauseSec, setPauseSec] = useState(0.35);

  const [isGenerating, setIsGenerating] = useState(false);
  const [genBanner, setGenBanner] = useState<string | null>(null);
  const [mergedOutput, setMergedOutput] = useState<{ blob: Blob; peaks: number[]; durationSec: number } | null>(null);

  // Voice picker modal
  const [voicePickerTargetId, setVoicePickerTargetId] = useState<string | null>(null);
  const [voiceSearch, setVoiceSearch] = useState('');
  const [voiceGenderFilter, setVoiceGenderFilter] = useState<'All' | 'Female' | 'Male'>('All');
  const [voiceAccentFilter, setVoiceAccentFilter] = useState<'All' | 'en-us' | 'en-gb'>('All');

  // Local History (IndexedDB, opt-in + private mode)
  const [privateMode, setPrivateMode] = useState(false);
  const [historyConsent, setHistoryConsent] = useState(false);
  const [historyEntries, setHistoryEntries] = useState<HistoryEntry[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSupportBanner, setShowSupportBanner] = useState(false);
  const [storageInfo, setStorageInfo] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const pendingJobRef = useRef<{
    jobId: string;
    resolve: (res: { samples: Float32Array; sampleRate: number }) => void;
    reject: (err: Error) => void;
    onChunk?: (idx: number, total: number) => void;
  } | null>(null);
  const cancelAllRef = useRef(false);
  const genCountRef = useRef(0);
  const hasCachedModelRef = useRef(false);
  useEffect(() => {
    hasCachedModelRef.current = hasCachedModel;
  }, [hasCachedModel]);

  useEffect(() => {
    if (capabilities) {
      setSelectedMode(capabilities.recommendedMode);
      setStatusMessage('Ready to download and start locally');
      if (capabilities.storageUsageMb !== null && capabilities.storageQuotaMb !== null) {
        setStorageInfo(`${capabilities.storageUsageMb} MB used of ~${capabilities.storageQuotaMb} MB quota`);
      }
    }
  }, [capabilities]);

  const refreshCacheAndHistory = useCallback(async () => {
    const cache = await checkModelCacheStatus();
    setHasCachedModel(cache.hasCachedModel);
    if (capabilities?.hasIndexedDb) {
      await purgeExpiredHistory().catch(() => undefined);
      const list = await listHistoryEntries().catch(() => []);
      setHistoryEntries(list);
    }
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate().catch(() => null);
      if (est && typeof est.usage === 'number' && typeof est.quota === 'number') {
        setStorageInfo(
          `${Math.round(est.usage / (1024 * 1024))} MB used of ~${Math.round(est.quota / (1024 * 1024))} MB quota`
        );
      }
    }
  }, [capabilities?.hasIndexedDb]);

  useEffect(() => {
    refreshCacheAndHistory();
    const interval = window.setInterval(() => {
      purgeExpiredHistory().catch(() => undefined);
    }, 1000 * 60 * 30);
    return () => {
      window.clearInterval(interval);
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [refreshCacheAndHistory]);

  const ensureWorker = useCallback(() => {
    if (workerRef.current) return workerRef.current;
    const worker = new Worker(new URL('../workers/kokoro.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'status') {
        setStatusMessage(msg.message);
      } else if (msg.type === 'progress') {
        const p = msg.payload;
        if (p.file && typeof p.total === 'number' && p.total > 0) {
          const totalBytes = p.total;
          const loadedBytes = p.loaded ?? 0;
          setDownloadFiles((prev) => ({
            ...prev,
            [p.file!]: {
              loaded: loadedBytes,
              total: totalBytes,
              progress: typeof p.progress === 'number' ? p.progress : (loadedBytes / totalBytes) * 100,
            },
          }));
        }
      } else if (msg.type === 'ready') {
        const voiceList = Object.entries(msg.voices).map(([id, v]) => ({
          id,
          name: v.name,
          language: v.language,
          gender: v.gender,
          traits: v.traits,
          overallGrade: v.overallGrade,
        }));
        setVoices(voiceList);
        setActiveBackend({ device: msg.deviceUsed, dtype: msg.dtypeUsed, threads: msg.threadsUsed });
        setFallbackNote(msg.fallbackReason ?? null);
        setEngineState('ready');
        setStatusMessage('Ready to generate');
        setEngineError(null);
        setHasCachedModel(true);

        trackEvent('model_download_completed', {
          voice_mode: 'ai',
          inference_engine: msg.deviceUsed,
          model_precision: msg.dtypeUsed,
          os_family: capabilities?.osFamily,
          device_category: capabilities?.deviceCategory,
          outcome: 'success',
        });
        if (hasCachedModelRef.current) {
          trackEvent('model_cache_used', {
            voice_mode: 'ai',
            inference_engine: msg.deviceUsed,
            model_precision: msg.dtypeUsed,
          });
        }
        if (!navigator.onLine) {
          trackEvent('offline_mode_used', { voice_mode: 'ai', inference_engine: msg.deviceUsed }, 'offline_ai_session');
        }
        refreshCacheAndHistory();
      } else if (msg.type === 'chunk_progress') {
        pendingJobRef.current?.onChunk?.(msg.chunkIndex, msg.chunkTotal);
      } else if (msg.type === 'result') {
        if (pendingJobRef.current?.jobId === msg.jobId) {
          pendingJobRef.current.resolve({ samples: msg.samples, sampleRate: msg.sampleRate });
          pendingJobRef.current = null;
        }
      } else if (msg.type === 'cancelled') {
        if (pendingJobRef.current?.jobId === msg.jobId) {
          pendingJobRef.current.reject(new Error('CANCELLED'));
          pendingJobRef.current = null;
        }
      } else if (msg.type === 'error') {
        if (msg.jobId && pendingJobRef.current?.jobId === msg.jobId) {
          pendingJobRef.current.reject(new Error(msg.message));
          pendingJobRef.current = null;
        } else {
          setEngineState('error');
          setEngineError(msg.message);
          setStatusMessage('Initialization failed');
          trackEvent('model_download_failed', {
            voice_mode: 'ai',
            inference_engine: selectedMode,
            os_family: capabilities?.osFamily,
            device_category: capabilities?.deviceCategory,
            outcome: 'failure',
            failure_category: msg.category,
          });
        }
      }
    };
    worker.onerror = () => {
      setEngineState('error');
      setEngineError('The background speech worker crashed (often due to low device memory). Try Low-Memory mode.');
      setStatusMessage('Worker stopped');
    };
    workerRef.current = worker;
    return worker;
  }, [capabilities, refreshCacheAndHistory, selectedMode]);

  const handleStartEngine = () => {
    setEngineError(null);
    setFallbackNote(null);
    setDownloadFiles({});
    setEngineState('loading');
    setStatusMessage('Downloading voice engine');

    trackEvent('model_download_started', {
      voice_mode: 'ai',
      inference_engine: PERFORMANCE_MODES[selectedMode].device,
      model_precision: PERFORMANCE_MODES[selectedMode].dtype,
      os_family: capabilities?.osFamily,
      device_category: capabilities?.deviceCategory,
    });

    const worker = ensureWorker();
    worker.postMessage({
      type: 'init',
      mode: selectedMode,
      crossOriginIsolated: Boolean(capabilities?.crossOriginIsolated),
      hardwareConcurrency: capabilities?.hardwareConcurrency ?? 1,
    } satisfies WorkerRequest);
  };

  const handleRemoveCachedModel = async () => {
    if (!window.confirm('Remove the cached Kokoro-82M voice model and voices from this browser?')) return;
    workerRef.current?.postMessage({ type: 'unload' } satisfies WorkerRequest);
    workerRef.current?.terminate();
    workerRef.current = null;
    await clearCachedModels();
    setEngineState('idle');
    setActiveBackend(null);
    setHasCachedModel(false);
    setDownloadFiles({});
    setStatusMessage('Cached model removed');
    await refreshCacheAndHistory();
  };

  const runWorkerSynthesis = (
    text: string,
    voiceId: string,
    effectiveSpeed: number,
    onChunk: (i: number, total: number) => void
  ): Promise<{ samples: Float32Array; sampleRate: number }> => {
    const worker = ensureWorker();
    const jobId = makeId();
    const maxChunkChars = selectedMode === 'low-memory' || capabilities?.deviceCategory !== 'desktop' ? 180 : 300;
    return new Promise((resolve, reject) => {
      pendingJobRef.current = { jobId, resolve, reject, onChunk };
      worker.postMessage({
        type: 'generate',
        jobId,
        text,
        voiceId,
        speed: effectiveSpeed,
        maxChunkChars,
      } satisfies WorkerRequest);
    });
  };

  const rebuildMergedAudio = useCallback(
    (list: ParagraphItem[]) => {
      const readyItems = list.filter((p) => p.samples && p.samples.length > 0);
      if (readyItems.length === 0) {
        setMergedOutput(null);
        return null;
      }
      const merged = mergeAudioSegments(
        readyItems.map((p) => ({
          samples: p.samples!,
          pauseAfterSec: pauseSec * getDeliveryPreset(p.preset).pauseMult,
        })),
        KOKORO_SAMPLE_RATE
      );
      const blob = encodeWavBlob(merged, KOKORO_SAMPLE_RATE);
      const peaks = extractWaveformPeaks(merged, 76);
      const durationSec = merged.length / KOKORO_SAMPLE_RATE;
      const out = { blob, peaks, durationSec };
      setMergedOutput(out);
      return out;
    },
    [pauseSec]
  );

  const handleGenerateParagraph = async (paragraphId: string, suppressFullMerge = false) => {
    if (engineState !== 'ready') return;
    const target = paragraphs.find((p) => p.id === paragraphId);
    if (!target || !target.text.trim()) return;

    const preset = getDeliveryPreset(target.preset);
    const effectiveSpeed = Math.max(0.5, Math.min(2.0, speed * preset.speedMult));
    const started = performance.now();

    setIsGenerating(true);
    setGenBanner(`Generating paragraph…`);
    setParagraphs((prev) =>
      prev.map((p) => (p.id === paragraphId ? { ...p, status: 'generating', error: undefined } : p))
    );

    trackEvent('ai_generation_started', {
      voice_mode: 'ai',
      inference_engine: activeBackend?.device,
      model_precision: activeBackend?.dtype,
      os_family: capabilities?.osFamily,
      device_category: capabilities?.deviceCategory,
      input_length_range: bucketInputLength(target.text.length),
    });

    try {
      const { samples, sampleRate } = await runWorkerSynthesis(
        target.text,
        target.voiceId,
        effectiveSpeed,
        (i, total) => setGenBanner(`Generating segment ${i} of ${total}…`)
      );

      const processed = normalizeAudio(samples, preset.gain);
      const rms = computeRms(processed);
      if (rms < 1e-5) {
        throw new Error('Generated audio appears silent. Please try again with different text.');
      }
      const wavBlob = encodeWavBlob(processed, sampleRate);
      const peaks = extractWaveformPeaks(processed, 56);
      const durationSec = processed.length / sampleRate;

      let updatedList: ParagraphItem[] = [];
      setParagraphs((prev) => {
        updatedList = prev.map((p) =>
          p.id === paragraphId
            ? { ...p, samples: processed, wavBlob, peaks, durationSec, status: 'ready', error: undefined }
            : p
        );
        return updatedList;
      });

      if (!suppressFullMerge) {
        // Defer so state catches up cleanly
        window.setTimeout(() => rebuildMergedAudio(updatedList), 0);
      }

      const elapsed = performance.now() - started;
      genCountRef.current += 1;
      if (genCountRef.current === 1 || genCountRef.current % 3 === 0) {
        setShowSupportBanner(true);
      }

      setGenBanner('Audio ready');
      trackEvent('paragraph_generated', {
        voice_mode: 'ai',
        inference_engine: activeBackend?.device,
        model_precision: activeBackend?.dtype,
        generation_duration_range: bucketDurationMs(elapsed),
        input_length_range: bucketInputLength(target.text.length),
        audio_duration_range: bucketAudioSec(durationSec),
        outcome: 'success',
      });
      trackEvent('ai_generation_completed', {
        voice_mode: 'ai',
        inference_engine: activeBackend?.device,
        model_precision: activeBackend?.dtype,
        os_family: capabilities?.osFamily,
        device_category: capabilities?.deviceCategory,
        generation_duration_range: bucketDurationMs(elapsed),
        input_length_range: bucketInputLength(target.text.length),
        audio_duration_range: bucketAudioSec(durationSec),
        outcome: 'success',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed.';
      if (msg === 'CANCELLED') {
        setParagraphs((prev) => prev.map((p) => (p.id === paragraphId ? { ...p, status: 'idle' } : p)));
        setGenBanner('Generation cancelled');
      } else {
        setParagraphs((prev) =>
          prev.map((p) => (p.id === paragraphId ? { ...p, status: 'error', error: msg } : p))
        );
        setGenBanner(null);
        trackEvent('ai_generation_failed', {
          voice_mode: 'ai',
          inference_engine: activeBackend?.device,
          model_precision: activeBackend?.dtype,
          outcome: 'failure',
          failure_category: /memory|oom/i.test(msg) ? 'out_of_memory' : 'synthesis_error',
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateAll = async () => {
    if (engineState !== 'ready' || isGenerating) return;
    const valid = paragraphs.filter((p) => p.text.trim().length > 0);
    if (valid.length === 0) return;

    const totalChars = valid.reduce((acc, p) => acc + p.text.length, 0);
    const warnLimit = capabilities?.deviceCategory === 'desktop' ? 4500 : 1500;
    if (totalChars > warnLimit) {
      const ok = window.confirm(
        `This script is ${totalChars.toLocaleString()} characters long. On memory-limited devices, long generations can take several minutes or run low on RAM. Continue?`
      );
      if (!ok) return;
    }

    cancelAllRef.current = false;
    setIsGenerating(true);
    const started = performance.now();
    const working: ParagraphItem[] = paragraphs.map((p) => ({ ...p }));

    try {
      for (let i = 0; i < valid.length; i++) {
        if (cancelAllRef.current) {
          setGenBanner('Generation cancelled');
          break;
        }
        const item = valid[i];
        setGenBanner(`Generating paragraph ${i + 1} of ${valid.length}`);
        setParagraphs((prev) => prev.map((p) => (p.id === item.id ? { ...p, status: 'generating', error: undefined } : p)));

        const preset = getDeliveryPreset(item.preset);
        const effSpeed = Math.max(0.5, Math.min(2.0, speed * preset.speedMult));
        const { samples, sampleRate } = await runWorkerSynthesis(item.text, item.voiceId, effSpeed, (c, t) => {
          setGenBanner(`Generating paragraph ${i + 1} of ${valid.length} (chunk ${c}/${t})`);
        });

        const processed = normalizeAudio(samples, preset.gain);
        if (computeRms(processed) < 1e-5) {
          throw new Error(`Paragraph ${i + 1} produced silent audio.`);
        }
        const wavBlob = encodeWavBlob(processed, sampleRate);
        const peaks = extractWaveformPeaks(processed, 56);
        const durationSec = processed.length / sampleRate;

        const idx = working.findIndex((w) => w.id === item.id);
        if (idx >= 0) {
          working[idx] = { ...working[idx], samples: processed, wavBlob, peaks, durationSec, status: 'ready' };
        }
        setParagraphs([...working]);
      }

      if (!cancelAllRef.current) {
        const merged = rebuildMergedAudio(working);
        setGenBanner('Audio ready');
        const elapsed = performance.now() - started;

        if (merged) {
          genCountRef.current += 1;
          if (genCountRef.current === 1 || genCountRef.current % 3 === 0) {
            setShowSupportBanner(true);
          }

          trackEvent('full_script_generated', {
            voice_mode: 'ai',
            inference_engine: activeBackend?.device,
            model_precision: activeBackend?.dtype,
            os_family: capabilities?.osFamily,
            device_category: capabilities?.deviceCategory,
            generation_duration_range: bucketDurationMs(elapsed),
            input_length_range: bucketInputLength(totalChars),
            audio_duration_range: bucketAudioSec(merged.durationSec),
            outcome: 'success',
          });
          trackEvent('ai_generation_completed', {
            voice_mode: 'ai',
            inference_engine: activeBackend?.device,
            model_precision: activeBackend?.dtype,
            os_family: capabilities?.osFamily,
            device_category: capabilities?.deviceCategory,
            generation_duration_range: bucketDurationMs(elapsed),
            input_length_range: bucketInputLength(totalChars),
            audio_duration_range: bucketAudioSec(merged.durationSec),
            outcome: 'success',
          });

          if (!privateMode && historyConsent && capabilities?.hasIndexedDb) {
            await saveHistoryEntry({
              id: makeId(),
              createdAt: Date.now(),
              title: working[0]?.text.slice(0, 48) || 'FreeTextToSpeech narration',
              mode: 'ai',
              paragraphs: working.map((p) => ({
                id: p.id,
                text: p.text,
                voiceId: p.voiceId,
                preset: p.preset,
              })),
              pauseSec,
              speed,
              audioDurationSec: merged.durationSec,
              audioBlob: merged.blob,
            }).catch(() => undefined);
            await refreshCacheAndHistory();
          }
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Generation failed.';
      if (msg === 'CANCELLED') {
        setGenBanner('Generation cancelled');
      } else {
        setGenBanner(`Error: ${msg}`);
        trackEvent('ai_generation_failed', {
          voice_mode: 'ai',
          inference_engine: activeBackend?.device,
          model_precision: activeBackend?.dtype,
          outcome: 'failure',
          failure_category: /memory|oom/i.test(msg) ? 'out_of_memory' : 'synthesis_error',
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStop = () => {
    cancelAllRef.current = true;
    const jobId = pendingJobRef.current?.jobId;
    if (jobId) {
      workerRef.current?.postMessage({ type: 'cancel', jobId } satisfies WorkerRequest);
    }
  };

  const totalChars = useMemo(() => paragraphs.reduce((acc, p) => acc + p.text.length, 0), [paragraphs]);
  const estSeconds = useMemo(
    () =>
      paragraphs.reduce(
        (acc, p) => acc + estimateNarrationSeconds(p.text, speed * getDeliveryPreset(p.preset).speedMult),
        0
      ) + Math.max(0, paragraphs.length - 1) * pauseSec,
    [paragraphs, speed, pauseSec]
  );

  // Aggregate real download progress across files reported by Transformers.js
  const downloadSummary = useMemo(() => {
    const entries = Object.values(downloadFiles);
    if (entries.length === 0) return null;
    const loaded = entries.reduce((a, b) => a + b.loaded, 0);
    const total = entries.reduce((a, b) => a + b.total, 0);
    if (total <= 0) return null;
    return {
      loadedMb: Math.round(loaded / (1024 * 1024)),
      totalMb: Math.round(total / (1024 * 1024)),
      percent: Math.min(100, Math.round((loaded / total) * 100)),
    };
  }, [downloadFiles]);

  const filteredVoices = useMemo(() => {
    return voices.filter((v) => {
      if (voiceGenderFilter !== 'All' && v.gender !== voiceGenderFilter) return false;
      if (voiceAccentFilter !== 'All' && v.language !== voiceAccentFilter) return false;
      if (voiceSearch.trim()) {
        const q = voiceSearch.toLowerCase();
        return v.name.toLowerCase().includes(q) || v.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [voices, voiceGenderFilter, voiceAccentFilter, voiceSearch]);

  const panelClass = lightMode
    ? 'border-slate-200 bg-white text-slate-900 shadow-sm'
    : 'border-line-strong bg-bg-secondary/90 text-ink-primary shadow-card';
  const inputClass = lightMode
    ? 'border-slate-300 bg-slate-50 text-slate-900 placeholder:text-slate-400'
    : 'border-line-strong bg-bg-primary/70 text-ink-primary placeholder:text-ink-muted';
  const muted = lightMode ? 'text-slate-600' : 'text-ink-secondary';

  // ==================== FIRST-TIME SETUP / DOWNLOAD GATE ====================
  if (engineState !== 'ready') {
    return (
      <div className={`rounded-2xl border p-6 sm:p-8 ${panelClass}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-accent-purple/15 px-3 py-1 font-mono text-[11px] font-semibold text-accent-violet">
              <Sparkles className="h-3.5 w-3.5" />
              On-device AI · Kokoro-82M ONNX
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl">AI Voice (Local Browser Engine)</h2>
            <p className={`mt-2 max-w-2xl text-sm leading-relaxed ${muted}`}>
              Generate natural Kokoro-82M narration and export lossless WAV files straight from your browser. All speech
              inference runs locally on your device — scripts and audio are never uploaded.
            </p>
          </div>
          {hasCachedModel && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-success/15 px-3 py-1 font-mono text-[11px] text-accent-success">
              <Database className="h-3.5 w-3.5" />
              Model cached locally
            </span>
          )}
        </div>

        {/* Performance Mode Selector */}
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {(['accelerated', 'compatibility', 'low-memory'] as PerformanceModeId[]).map((modeId) => {
            const meta = PERFORMANCE_MODES[modeId];
            const active = selectedMode === modeId;
            const recommended = capabilities?.recommendedMode === modeId;
            return (
              <button
                key={modeId}
                type="button"
                disabled={engineState === 'loading'}
                onClick={() => setSelectedMode(modeId)}
                className={`rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-accent-purple bg-accent-purple/12'
                    : lightMode
                      ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                      : 'border-line-subtle bg-bg-primary/50 hover:border-line-strong'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold">{meta.label}</span>
                  {recommended && (
                    <span className="rounded-full bg-accent-cyan/15 px-2 py-0.5 font-mono text-[10px] text-accent-cyan">
                      Rec.
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[11px] text-accent-violet">{meta.estimatedSizeLabel}</p>
                <p className={`mt-2 text-xs leading-relaxed ${muted}`}>{meta.description}</p>
              </button>
            );
          })}
        </div>

        {/* Device Capabilities & Warnings */}
        {capabilities && (
          <div className={`mt-5 rounded-xl border p-4 text-xs ${lightMode ? 'border-slate-200 bg-slate-50' : 'border-line-subtle bg-bg-primary/60'}`}>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 font-mono">
              <span>OS: {capabilities.osFamily}</span>
              <span>WebGPU: {capabilities.hasWebGpuAdapter ? 'Available' : 'Unavailable'}</span>
              <span>WASM: {capabilities.hasWasm ? 'Yes' : 'No'}</span>
              <span>
                Threads: {capabilities.crossOriginIsolated ? 'Multi-thread' : 'Single-thread (safe fallback)'}
              </span>
              {capabilities.deviceMemoryGb !== null && <span>RAM est.: ~{capabilities.deviceMemoryGb} GB</span>}
              {storageInfo && <span>Storage: {storageInfo}</span>}
            </div>
            <p className={`mt-2.5 leading-relaxed ${muted}`}>
              Initial setup requires internet access and downloads{' '}
              <strong>{PERFORMANCE_MODES[selectedMode].estimatedSizeLabel}</strong>. Consider Wi-Fi if on mobile data.
              Files are cached automatically for subsequent visits and offline use once verified.
            </p>
            {capabilities.notes.length > 0 && (
              <ul className={`mt-2 list-disc space-y-1 pl-4 ${muted}`}>
                {capabilities.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Real Loading & Progress */}
        {engineState === 'loading' && (
          <div className="mt-6 rounded-xl border border-accent-purple/40 bg-accent-purple/10 p-5">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <Loader2 className="h-4 w-4 animate-spin text-accent-cyan" />
              <span>{statusMessage}</span>
            </div>
            {downloadSummary ? (
              <div className="mt-3">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/30">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-accent-purple to-accent-cyan transition-all duration-200"
                    style={{ width: `${downloadSummary.percent}%` }}
                  />
                </div>
                <div className="mt-1.5 flex justify-between font-mono text-[11px] text-ink-secondary">
                  <span>
                    {downloadSummary.loadedMb} MB / {downloadSummary.totalMb} MB downloaded
                  </span>
                  <span>{downloadSummary.percent}%</span>
                </div>
              </div>
            ) : (
              <p className={`mt-2 font-mono text-xs ${muted}`}>
                Waiting for model metadata from Hugging Face CDN…
              </p>
            )}
          </div>
        )}

        {engineError && (
          <div className="mt-5 rounded-xl border border-accent-danger/40 bg-accent-danger/10 p-4 text-sm text-accent-danger">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Unable to start AI Voice on this device</p>
                <p className="mt-1 text-xs">{engineError}</p>
                <p className="mt-2 text-xs text-ink-secondary">
                  Try switching to <strong>Low-Memory (WASM q8 sequential)</strong>, closing other tabs, checking
                  internet connectivity, or using <strong>Instant Voice</strong>.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={engineState === 'loading' || (capabilities !== null && !capabilities.hasWasm)}
            onClick={handleStartEngine}
            className="btn-primary h-12 !px-7 text-sm"
          >
            {engineState === 'loading' ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Preparing Studio…
              </>
            ) : engineError ? (
              <>
                <RotateCcw className="h-4 w-4" />
                Retry Download
              </>
            ) : hasCachedModel ? (
              <>
                <Sparkles className="h-4 w-4" />
                Start Voice Studio (Cached)
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Start Voice Studio
              </>
            )}
          </button>

          {hasCachedModel && (
            <button
              type="button"
              onClick={handleRemoveCachedModel}
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-line-subtle px-4 text-xs font-medium text-ink-secondary hover:border-accent-danger/40 hover:text-accent-danger"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove cached model
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==================== READY STUDIO EDITOR ====================
  return (
    <div className="space-y-5">
      {/* Status & Utility Bar */}
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${panelClass}`}>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-success/15 px-2.5 py-1 font-mono text-[11px] text-accent-success">
            <span className="h-1.5 w-1.5 rounded-full bg-accent-success" />
            {genBanner || 'Ready to generate'}
          </span>
          {activeBackend && (
            <span className="font-mono text-[11px] text-ink-muted">
              {activeBackend.device.toUpperCase()} · {activeBackend.dtype} · {activeBackend.threads}t
            </span>
          )}
          {!navigator.onLine && (
            <span className="inline-flex items-center gap-1 rounded-full bg-accent-cyan/15 px-2 py-0.5 font-mono text-[10px] text-accent-cyan">
              <WifiOff className="h-3 w-3" /> Offline
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPrivateMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
              privateMode
                ? 'border-accent-cyan/50 bg-accent-cyan/12 text-accent-cyan'
                : 'border-line-subtle text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Lock className="h-3 w-3" />
            {privateMode ? 'Private mode' : 'Private: off'}
          </button>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle px-2.5 py-1.5 font-mono text-[11px] text-ink-secondary hover:text-ink-primary"
          >
            <History className="h-3 w-3" />
            History ({historyEntries.length})
          </button>
          <button
            type="button"
            onClick={handleRemoveCachedModel}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-subtle px-2.5 py-1.5 font-mono text-[11px] text-ink-muted hover:text-accent-danger"
          >
            <Trash2 className="h-3 w-3" />
            Clear model
          </button>
        </div>
      </div>

      {fallbackNote && (
        <div className="rounded-xl border border-accent-warning/35 bg-accent-warning/10 px-4 py-2.5 text-xs text-accent-warning">
          {fallbackNote}
        </div>
      )}

      {/* Quick Start Use-Case & Dialogue Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setParagraphs(EXAMPLE_DIALOGUE.map((p) => ({ ...p, id: makeId(), status: 'idle' })));
            setMergedOutput(null);
          }}
          className="rounded-full border border-accent-purple/40 bg-accent-purple/15 px-3 py-1.5 text-xs font-semibold text-accent-violet hover:bg-accent-purple/25"
        >
          Load 2-Speaker Dialogue Example
        </button>
        {USE_CASE_PRESETS.slice(0, 6).map((uc) => (
          <button
            key={uc.id}
            type="button"
            title={uc.tip}
            onClick={() => {
              setSpeed(uc.speed);
              setPauseSec(uc.pause);
              setParagraphs((prev) =>
                prev.map((p, idx) => (idx === 0 ? { ...p, voiceId: uc.voiceId, preset: uc.preset } : p))
              );
            }}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-medium transition-colors ${
              lightMode
                ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                : 'border-line-subtle bg-bg-secondary text-ink-secondary hover:text-ink-primary'
            }`}
          >
            {uc.label}
          </button>
        ))}
      </div>

      {/* Global Speed & Pause Controls */}
      <div className={`grid gap-4 rounded-2xl border p-4 sm:grid-cols-3 ${panelClass}`}>
        <div>
          <label htmlFor="ai-speed" className={`flex justify-between text-xs font-semibold ${muted}`}>
            <span>Base Speed</span>
            <span className="font-mono">{speed.toFixed(2)}×</span>
          </label>
          <input
            id="ai-speed"
            type="range"
            min={0.6}
            max={1.6}
            step={0.05}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="studio-slider mt-2.5 w-full"
          />
        </div>
        <div>
          <label htmlFor="ai-pause" className={`flex justify-between text-xs font-semibold ${muted}`}>
            <span>Paragraph Pause</span>
            <span className="font-mono">{pauseSec.toFixed(2)}s</span>
          </label>
          <input
            id="ai-pause"
            type="range"
            min={0.0}
            max={1.5}
            step={0.05}
            value={pauseSec}
            onChange={(e) => setPauseSec(Number(e.target.value))}
            className="studio-slider mt-2.5 w-full"
          />
        </div>
        <div className="flex items-center justify-between sm:justify-end sm:gap-5">
          <div className="text-left sm:text-right">
            <div className="font-mono text-xs text-ink-muted">{totalChars} chars</div>
            <div className="font-mono text-xs text-accent-cyan">Est. ~{formatDuration(estSeconds)}</div>
          </div>
        </div>
      </div>

      {/* Paragraphs Editor */}
      <div className="space-y-3">
        {paragraphs.map((p, idx) => {
          const voiceMeta = voices.find((v) => v.id === p.voiceId);
          return (
            <div key={p.id} className={`rounded-2xl border p-4 sm:p-5 ${panelClass}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-7 w-8 items-center justify-center rounded-lg bg-accent-purple/20 font-mono text-xs font-bold text-accent-violet">
                    P{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVoicePickerTargetId(p.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${inputClass}`}
                  >
                    <Mic2 className="h-3.5 w-3.5 text-accent-cyan" />
                    {voiceMeta ? `${voiceMeta.name} (${voiceMeta.language === 'en-gb' ? 'UK' : 'US'})` : p.voiceId}
                  </button>
                  <select
                    aria-label={`Delivery preset for paragraph ${idx + 1}`}
                    value={p.preset}
                    onChange={(e) =>
                      setParagraphs((prev) =>
                        prev.map((item) => (item.id === p.id ? { ...item, preset: e.target.value } : item))
                      )
                    }
                    className={`rounded-xl border px-2.5 py-1.5 text-xs font-medium ${inputClass}`}
                  >
                    {DELIVERY_PRESETS.map((pr) => (
                      <option key={pr.id} value={pr.id}>
                        {pr.label} (approx.)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      setParagraphs((prev) => {
                        const copy = [...prev];
                        [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                        return copy;
                      })
                    }
                    aria-label="Move paragraph up"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-white/5 hover:text-ink-primary disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === paragraphs.length - 1}
                    onClick={() =>
                      setParagraphs((prev) => {
                        const copy = [...prev];
                        [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                        return copy;
                      })
                    }
                    aria-label="Move paragraph down"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-white/5 hover:text-ink-primary disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setParagraphs((prev) => {
                        const copy = [...prev];
                        copy.splice(idx + 1, 0, {
                          id: makeId(),
                          text: p.text,
                          voiceId: p.voiceId,
                          preset: p.preset,
                          status: 'idle',
                        });
                        return copy;
                      })
                    }
                    aria-label="Duplicate paragraph"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-white/5 hover:text-ink-primary"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={paragraphs.length === 1}
                    onClick={() => setParagraphs((prev) => prev.filter((item) => item.id !== p.id))}
                    aria-label="Delete paragraph"
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-white/5 hover:text-accent-danger disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <textarea
                rows={3}
                value={p.text}
                onChange={(e) =>
                  setParagraphs((prev) =>
                    prev.map((item) => (item.id === p.id ? { ...item, text: e.target.value } : item))
                  )
                }
                placeholder="Write this speaker's line…"
                aria-label={`Text for paragraph ${idx + 1}`}
                className={`mt-3 w-full rounded-xl border p-3 text-sm leading-relaxed focus:border-accent-cyan focus:outline-none ${inputClass}`}
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isGenerating || !p.text.trim()}
                    onClick={() => handleGenerateParagraph(p.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-accent-purple/20 px-3.5 text-xs font-semibold text-accent-violet hover:bg-accent-purple/30 disabled:opacity-50"
                  >
                    {p.status === 'generating' ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : p.status === 'ready' ? (
                      <RotateCcw className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {p.status === 'generating' ? 'Generating…' : p.status === 'ready' ? 'Regenerate' : 'Generate line'}
                  </button>
                  <span className="font-mono text-[11px] text-ink-muted">{p.text.length} chars</span>
                </div>
                <span className="text-[11px] text-ink-muted">
                  Delivery presets are heuristic pacing/pause approximations.
                </span>
              </div>

              {p.error && <p className="mt-2 text-xs text-accent-danger">{p.error}</p>}

              {p.wavBlob && p.peaks && (
                <div className="mt-3">
                  <StudioWaveformPlayer
                    blob={p.wavBlob}
                    peaks={p.peaks}
                    durationSec={p.durationSec ?? 0}
                    filename={`freetexttospeech-p${idx + 1}-${p.voiceId}.wav`}
                    title={`Paragraph ${idx + 1}`}
                    lightMode={lightMode}
                    canShare={Boolean(capabilities?.hasShareFiles)}
                    onDownload={() =>
                      trackEvent('audio_export_initiated', {
                        voice_mode: 'ai',
                        format: 'wav',
                        source_location: 'paragraph',
                      })
                    }
                  />
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={() =>
            setParagraphs((prev) => [
              ...prev,
              {
                id: makeId(),
                text: '',
                voiceId: prev.length % 2 === 1 ? 'am_michael' : 'af_bella',
                preset: 'neutral',
                status: 'idle',
              },
            ])
          }
          className={`flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed py-3.5 text-sm font-medium transition-colors ${
            lightMode
              ? 'border-slate-300 text-slate-600 hover:border-purple-400 hover:text-purple-700'
              : 'border-line-strong text-ink-secondary hover:border-accent-purple/60 hover:text-ink-primary'
          }`}
        >
          <Plus className="h-4 w-4" />
          Add Paragraph
        </button>
      </div>

      {/* Sticky Primary Generation Bar */}
      <div
        className={`sticky bottom-3 z-30 flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3.5 backdrop-blur-xl ${
          lightMode ? 'border-slate-300 bg-white/95 shadow-lg' : 'border-line-strong bg-bg-secondary/95 shadow-card'
        }`}
      >
        <div className="text-xs">
          <div className="font-semibold">{isGenerating ? genBanner || 'Generating…' : 'Complete Narration'}</div>
          <div className={`font-mono text-[11px] ${muted}`}>
            {paragraphs.length} paragraph{paragraphs.length === 1 ? '' : 's'} · {totalChars} chars · est.{' '}
            {formatDuration(estSeconds)}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isGenerating ? (
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent-danger px-5 text-sm font-semibold text-white"
            >
              <Square className="h-4 w-4 fill-current" />
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerateAll}
              disabled={paragraphs.every((p) => !p.text.trim())}
              className="btn-primary h-11 !px-6 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              Generate Complete Script
            </button>
          )}
        </div>
      </div>

      {/* Merged Full Output Player */}
      {mergedOutput && (
        <div className={`rounded-2xl border border-accent-purple/45 p-5 ${panelClass}`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold">Full Narration Export</h3>
            <span className="font-mono text-xs text-accent-success">
              {formatDuration(mergedOutput.durationSec)} · 24 kHz Mono WAV
            </span>
          </div>
          <StudioWaveformPlayer
            blob={mergedOutput.blob}
            peaks={mergedOutput.peaks}
            durationSec={mergedOutput.durationSec}
            filename="freetexttospeech-narration.wav"
            title="FreeTextToSpeech Complete Narration"
            lightMode={lightMode}
            canShare={Boolean(capabilities?.hasShareFiles)}
            onDownload={() =>
              trackEvent('audio_export_initiated', {
                voice_mode: 'ai',
                format: 'wav',
                source_location: 'full_script',
              })
            }
          />
        </div>
      )}

      {/* Occasional Dismissible GitHub Support Message */}
      {showSupportBanner && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${
            lightMode ? 'border-purple-200 bg-purple-50 text-slate-800' : 'border-accent-purple/35 bg-accent-purple/10 text-ink-primary'
          }`}
        >
          <span>Enjoying FreeTextToSpeech? Support the open-source project on GitHub.</span>
          <div className="flex items-center gap-2">
            <a
              href={SITE_CONFIG.voxstudio.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('github_clicked', { voice_mode: 'ai', source_location: 'post_gen_banner' })}
              className="inline-flex items-center gap-1 font-semibold text-accent-cyan hover:underline"
            >
              View on GitHub <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => setShowSupportBanner(false)}
              aria-label="Dismiss support message"
              className="text-ink-muted hover:text-ink-primary"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Opt-in 7-Day IndexedDB History Drawer */}
      {showHistory && (
        <div className={`rounded-2xl border p-5 ${panelClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle pb-3">
            <div>
              <h3 className="font-display text-lg font-bold">Local Generation History (7-day expiry)</h3>
              <p className={`flex items-center gap-1.5 text-xs ${muted}`}>
                <HardDrive className="h-3.5 w-3.5" />
                {storageInfo ?? 'Stored locally in your browser IndexedDB'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={historyConsent}
                  disabled={privateMode}
                  onChange={(e) => setHistoryConsent(e.target.checked)}
                />
                Save future audio locally
              </label>
              {historyEntries.length > 0 && (
                <button
                  type="button"
                  onClick={async () => {
                    await clearAllHistory();
                    await refreshCacheAndHistory();
                  }}
                  className="text-xs text-accent-danger hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>
          </div>

          {historyEntries.length === 0 ? (
            <p className={`mt-4 text-xs ${muted}`}>
              No saved entries yet. Enable “Save future audio locally” (with Private mode off) to keep scripts and WAV
              audio in this browser for up to 7 days.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {historyEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line-subtle bg-bg-primary/40 p-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-semibold text-ink-primary">{entry.title}</div>
                    <div className="font-mono text-[10px] text-ink-muted">
                      {new Date(entry.createdAt).toLocaleString()} · {formatDuration(entry.audioDurationSec)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setParagraphs(entry.paragraphs.map((ep) => ({ ...ep, status: 'idle' })));
                        setSpeed(entry.speed);
                        setPauseSec(entry.pauseSec);
                        setMergedOutput({
                          blob: entry.audioBlob,
                          peaks: Array(48).fill(0.35),
                          durationSec: entry.audioDurationSec,
                        });
                      }}
                      className="rounded-lg border border-line-subtle px-2.5 py-1 text-accent-cyan hover:border-accent-cyan/50"
                    >
                      Restore
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteHistoryEntry(entry.id);
                        await refreshCacheAndHistory();
                      }}
                      aria-label="Delete history entry"
                      className="p-1 text-ink-muted hover:text-accent-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile-Friendly Voice Picker Sheet */}
      {voicePickerTargetId && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choose a voice"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setVoicePickerTargetId(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-2xl overflow-hidden rounded-t-3xl border border-line-strong bg-bg-secondary shadow-card sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line-subtle px-5 py-4">
              <h3 className="font-display text-lg font-bold text-ink-primary">
                Select Kokoro Voice ({voices.length})
              </h3>
              <button
                type="button"
                onClick={() => setVoicePickerTargetId(null)}
                aria-label="Close voice selector"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 border-b border-line-subtle p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={voiceSearch}
                  onChange={(e) => setVoiceSearch(e.target.value)}
                  placeholder="Search voices (e.g. Bella, Michael, Emma)…"
                  className="w-full rounded-xl border border-line-strong bg-bg-primary py-2.5 pl-9 pr-3 text-sm text-ink-primary focus:border-accent-cyan focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                {(['All', 'Female', 'Male'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setVoiceGenderFilter(g)}
                    className={`rounded-lg border px-3 py-1 ${
                      voiceGenderFilter === g ? 'border-accent-purple bg-accent-purple/20 text-ink-primary' : 'border-line-subtle text-ink-secondary'
                    }`}
                  >
                    {g}
                  </button>
                ))}
                {(['All', 'en-us', 'en-gb'] as const).map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setVoiceAccentFilter(a)}
                    className={`rounded-lg border px-3 py-1 ${
                      voiceAccentFilter === a ? 'border-accent-cyan/70 bg-accent-cyan/15 text-accent-cyan' : 'border-line-subtle text-ink-secondary'
                    }`}
                  >
                    {a === 'All' ? 'All accents' : a === 'en-us' ? 'American' : 'British'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid max-h-[50vh] grid-cols-2 gap-2.5 overflow-y-auto p-4 sm:grid-cols-3">
              {filteredVoices.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setParagraphs((prev) =>
                      prev.map((item) => (item.id === voicePickerTargetId ? { ...item, voiceId: v.id } : item))
                    );
                    setVoicePickerTargetId(null);
                  }}
                  className="rounded-xl border border-line-subtle bg-bg-primary/70 p-3 text-left transition-colors hover:border-accent-purple/70 hover:bg-bg-elevated"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm font-semibold text-ink-primary">{v.name}</span>
                    {v.overallGrade && <span className="font-mono text-[10px] text-accent-cyan">{v.overallGrade}</span>}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-ink-muted">
                    {v.language === 'en-gb' ? 'UK' : 'US'} · {v.gender}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
