/// <reference lib="webworker" />
import { KokoroTTS } from 'kokoro-js';
import { env as transformersEnv } from '@huggingface/transformers';

const MODEL_ID = 'onnx-community/Kokoro-82M-v1.0-ONNX';

export type WorkerRequest =
  | {
      type: 'init';
      mode: 'accelerated' | 'compatibility' | 'low-memory';
      crossOriginIsolated: boolean;
      hardwareConcurrency: number;
    }
  | {
      type: 'generate';
      jobId: string;
      text: string;
      voiceId: string;
      speed: number;
      maxChunkChars: number;
    }
  | { type: 'cancel'; jobId: string }
  | { type: 'unload' };

export type WorkerProgressPayload = {
  status: string;
  file?: string;
  progress?: number;
  loaded?: number;
  total?: number;
};

export type WorkerResponse =
  | { type: 'status'; message: string; stage: 'checking' | 'downloading' | 'preparing' | 'ready' | 'fallback' }
  | { type: 'progress'; payload: WorkerProgressPayload }
  | {
      type: 'ready';
      deviceUsed: 'webgpu' | 'wasm';
      dtypeUsed: string;
      threadsUsed: number;
      voices: Record<string, { name: string; language: string; gender: string; traits?: string; overallGrade?: string }>;
      fallbackReason?: string;
    }
  | { type: 'chunk_progress'; jobId: string; chunkIndex: number; chunkTotal: number }
  | { type: 'result'; jobId: string; samples: Float32Array; sampleRate: number }
  | { type: 'cancelled'; jobId: string }
  | { type: 'error'; jobId?: string; message: string; category: string };

let tts: KokoroTTS | null = null;
let activeDevice: 'webgpu' | 'wasm' = 'wasm';
let activeDtype = 'q8';
let activeThreads = 1;
const cancelledJobs = new Set<string>();

function splitChunks(text: string, maxChars: number): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];
  const sentences = clean.match(/[^.!?]+(?:[.!?]+["')\]”’]*|$)/g) ?? [clean];
  const out: string[] = [];
  let buf = '';
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if ((buf + ' ' + s).trim().length <= maxChars) {
      buf = (buf + ' ' + s).trim();
    } else {
      if (buf) out.push(buf);
      if (s.length <= maxChars) {
        buf = s;
      } else {
        const words = s.split(/\s+/);
        buf = '';
        for (const w of words) {
          if ((buf + ' ' + w).trim().length <= maxChars) {
            buf = (buf + ' ' + w).trim();
          } else {
            if (buf) out.push(buf);
            buf = w;
          }
        }
      }
    }
  }
  if (buf) out.push(buf);
  return out;
}

function configureWasm(crossOriginIsolated: boolean, hardwareConcurrency: number, lowMemory: boolean): number {
  const wasmEnv = transformersEnv.backends.onnx.wasm;
  if (wasmEnv) {
    // Without COOP/COEP headers (e.g. GitHub Pages), multithreading isn't available -> force 1 thread safely.
    const threads = crossOriginIsolated && !lowMemory ? Math.max(1, Math.min(4, hardwareConcurrency || 1)) : 1;
    wasmEnv.numThreads = threads;
    wasmEnv.proxy = false;
    return threads;
  }
  return 1;
}

async function loadModel(
  device: 'webgpu' | 'wasm',
  dtype: 'fp32' | 'fp16' | 'q8',
  crossOriginIsolated: boolean,
  hardwareConcurrency: number,
  lowMemory: boolean
): Promise<KokoroTTS> {
  // Always keep local cache enabled & disable local server lookup
  transformersEnv.allowLocalModels = false;
  transformersEnv.useBrowserCache = true;
  activeThreads = device === 'wasm' ? configureWasm(crossOriginIsolated, hardwareConcurrency, lowMemory) : 1;

  const instance = await KokoroTTS.from_pretrained(MODEL_ID, {
    device,
    dtype,
    progress_callback: (info: WorkerProgressPayload) => {
      self.postMessage({
        type: 'progress',
        payload: {
          status: info.status ?? '',
          file: info.file,
          progress: typeof info.progress === 'number' ? info.progress : undefined,
          loaded: typeof info.loaded === 'number' ? info.loaded : undefined,
          total: typeof info.total === 'number' ? info.total : undefined,
        },
      } satisfies WorkerResponse);
    },
  });

  // Real sanity synthesis check so we confirm inference actually works on this backend
  self.postMessage({
    type: 'status',
    stage: 'preparing',
    message: 'Verifying voice engine on your device…',
  } satisfies WorkerResponse);

  const checkAudio = await instance.generate('Ready.', { voice: 'af_heart', speed: 1.0 });
  const pcm = checkAudio.audio;
  if (!pcm || pcm.length === 0) {
    throw new Error('Model verification returned empty audio.');
  }

  return instance;
}

self.addEventListener('message', async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;

  if (msg.type === 'cancel') {
    cancelledJobs.add(msg.jobId);
    return;
  }

  if (msg.type === 'unload') {
    tts = null;
    return;
  }

  if (msg.type === 'init') {
    try {
      self.postMessage({
        type: 'status',
        stage: 'downloading',
        message: 'Downloading voice engine…',
      } satisfies WorkerResponse);

      let fallbackReason: string | undefined;

      if (msg.mode === 'accelerated') {
        try {
          tts = await loadModel('webgpu', 'fp32', msg.crossOriginIsolated, msg.hardwareConcurrency, false);
          activeDevice = 'webgpu';
          activeDtype = 'fp32';
        } catch {
          fallbackReason = 'WebGPU initialization failed; switched automatically to WASM q8 compatibility mode.';
          self.postMessage({
            type: 'status',
            stage: 'fallback',
            message: fallbackReason,
          } satisfies WorkerResponse);
          tts = await loadModel('wasm', 'q8', msg.crossOriginIsolated, msg.hardwareConcurrency, false);
          activeDevice = 'wasm';
          activeDtype = 'q8';
        }
      } else {
        const isLow = msg.mode === 'low-memory';
        tts = await loadModel('wasm', 'q8', msg.crossOriginIsolated, msg.hardwareConcurrency, isLow);
        activeDevice = 'wasm';
        activeDtype = 'q8';
      }

      self.postMessage({
        type: 'ready',
        deviceUsed: activeDevice,
        dtypeUsed: activeDtype,
        threadsUsed: activeThreads,
        voices: tts.voices as WorkerResponse extends { voices: infer V } ? V : never,
        fallbackReason,
      } satisfies WorkerResponse);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to initialize the local voice engine.';
      const category = /network|fetch|failed to fetch/i.test(message)
        ? 'network_error'
        : /memory|oom|allocation/i.test(message)
          ? 'out_of_memory'
          : 'init_error';
      self.postMessage({ type: 'error', message, category } satisfies WorkerResponse);
    }
    return;
  }

  if (msg.type === 'generate') {
    if (!tts) {
      self.postMessage({
        type: 'error',
        jobId: msg.jobId,
        message: 'Voice engine is not initialized yet.',
        category: 'not_initialized',
      } satisfies WorkerResponse);
      return;
    }

    cancelledJobs.delete(msg.jobId);

    try {
      const chunks = splitChunks(msg.text, Math.max(120, Math.min(420, msg.maxChunkChars)));
      if (chunks.length === 0) {
        self.postMessage({
          type: 'error',
          jobId: msg.jobId,
          message: 'Please enter some text before generating audio.',
          category: 'empty_text',
        } satisfies WorkerResponse);
        return;
      }

      const pcmParts: Float32Array[] = [];
      let totalLen = 0;
      const sampleRate = 24000;
      const pauseGap = Math.round(sampleRate * 0.14);

      for (let i = 0; i < chunks.length; i++) {
        if (cancelledJobs.has(msg.jobId)) {
          cancelledJobs.delete(msg.jobId);
          self.postMessage({ type: 'cancelled', jobId: msg.jobId } satisfies WorkerResponse);
          return;
        }

        self.postMessage({
          type: 'chunk_progress',
          jobId: msg.jobId,
          chunkIndex: i + 1,
          chunkTotal: chunks.length,
        } satisfies WorkerResponse);

        const audio = await tts.generate(chunks[i], {
          voice: msg.voiceId as Parameters<KokoroTTS['generate']>[1] extends { voice?: infer V } ? V : never,
          speed: msg.speed,
        });

        const part = new Float32Array(audio.audio);
        pcmParts.push(part);
        totalLen += part.length + (i < chunks.length - 1 ? pauseGap : 0);
      }

      if (cancelledJobs.has(msg.jobId)) {
        cancelledJobs.delete(msg.jobId);
        self.postMessage({ type: 'cancelled', jobId: msg.jobId } satisfies WorkerResponse);
        return;
      }

      const merged = new Float32Array(totalLen);
      let offset = 0;
      for (let i = 0; i < pcmParts.length; i++) {
        merged.set(pcmParts[i], offset);
        offset += pcmParts[i].length + (i < pcmParts.length - 1 ? pauseGap : 0);
      }

      self.postMessage(
        { type: 'result', jobId: msg.jobId, samples: merged, sampleRate } satisfies WorkerResponse,
        [merged.buffer]
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Speech synthesis failed.';
      const category = /memory|oom|allocation/i.test(message) ? 'out_of_memory' : 'synthesis_error';
      self.postMessage({ type: 'error', jobId: msg.jobId, message, category } satisfies WorkerResponse);
    }
  }
});
