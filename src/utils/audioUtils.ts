export const KOKORO_SAMPLE_RATE = 24000;

/**
 * Splits long text into model-safe chunks at sentence boundaries.
 * Keeps chunks short on low-memory devices to stay within memory limits.
 */
export function splitTextIntoChunks(text: string, maxChars = 280): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const sentenceMatches = clean.match(/[^.!?]+(?:[.!?]+["')\]”’]*|$)/g) ?? [clean];
  const chunks: string[] = [];
  let current = '';

  for (const rawSentence of sentenceMatches) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if (sentence.length > maxChars) {
      if (current) {
        chunks.push(current.trim());
        current = '';
      }
      // Split overly long sentence on commas/semicolons, then spaces
      const clauses = sentence.split(/(?<=[,;:])\s+/);
      let sub = '';
      for (const clause of clauses) {
        if ((sub + ' ' + clause).trim().length <= maxChars) {
          sub = (sub + ' ' + clause).trim();
        } else {
          if (sub) chunks.push(sub);
          if (clause.length <= maxChars) {
            sub = clause;
          } else {
            const words = clause.split(/\s+/);
            sub = '';
            for (const w of words) {
              if ((sub + ' ' + w).trim().length <= maxChars) {
                sub = (sub + ' ' + w).trim();
              } else {
                if (sub) chunks.push(sub);
                sub = w;
              }
            }
          }
        }
      }
      if (sub) chunks.push(sub);
      continue;
    }

    if ((current + ' ' + sentence).trim().length <= maxChars) {
      current = (current + ' ' + sentence).trim();
    } else {
      if (current) chunks.push(current.trim());
      current = sentence;
    }
  }
  if (current) chunks.push(current.trim());
  return chunks;
}

/**
 * Applies soft linear fade-in/out to prevent clicks at segment joins.
 */
export function applyEdgeFade(samples: Float32Array, sampleRate = KOKORO_SAMPLE_RATE, fadeMs = 12): Float32Array {
  const out = new Float32Array(samples);
  const fadeSamples = Math.min(Math.floor((sampleRate * fadeMs) / 1000), Math.floor(out.length / 2));
  for (let i = 0; i < fadeSamples; i++) {
    const factor = i / fadeSamples;
    out[i] *= factor;
    out[out.length - 1 - i] *= factor;
  }
  return out;
}

/**
 * Soft peak normalization & clipping prevention.
 */
export function normalizeAudio(samples: Float32Array, gain = 1.0): Float32Array {
  const out = new Float32Array(samples.length);
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const val = samples[i] * gain;
    const abs = Math.abs(val);
    if (abs > peak) peak = abs;
    out[i] = val;
  }
  const ceiling = 0.96;
  if (peak > ceiling && peak > 1e-6) {
    const scale = ceiling / peak;
    for (let i = 0; i < out.length; i++) {
      out[i] *= scale;
    }
  }
  return out;
}

/**
 * Checks whether generated audio contains non-silent signal.
 */
export function computeRms(samples: Float32Array): number {
  if (!samples.length) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i++) {
    sum += samples[i] * samples[i];
  }
  return Math.sqrt(sum / samples.length);
}

/**
 * Merges multiple Float32Array segments with exact silence gaps (in seconds).
 */
export function mergeAudioSegments(
  segments: { samples: Float32Array; pauseAfterSec: number }[],
  sampleRate = KOKORO_SAMPLE_RATE
): Float32Array {
  if (segments.length === 0) return new Float32Array(0);

  let totalLength = 0;
  const faded = segments.map((seg, idx) => {
    const clean = applyEdgeFade(seg.samples, sampleRate, 10);
    const gap = idx < segments.length - 1 ? Math.max(0, Math.round(seg.pauseAfterSec * sampleRate)) : 0;
    totalLength += clean.length + gap;
    return { clean, gap };
  });

  const merged = new Float32Array(totalLength);
  let offset = 0;
  for (const item of faded) {
    merged.set(item.clean, offset);
    offset += item.clean.length + item.gap;
  }
  return normalizeAudio(merged, 1.0);
}

/**
 * Encodes mono Float32Array PCM samples as a standard 16-bit WAV Blob.
 */
export function encodeWavBlob(samples: Float32Array, sampleRate = KOKORO_SAMPLE_RATE): Blob {
  const numChannels = 1;
  const bytesPerSample = 2;
  const dataSize = samples.length * numChannels * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true);
  view.setUint16(32, numChannels * bytesPerSample, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Extracts normalized waveform bar amplitudes directly from real PCM audio.
 */
export function extractWaveformPeaks(samples: Float32Array, barCount = 72): number[] {
  if (!samples.length || barCount <= 0) return Array(Math.max(1, barCount)).fill(0.08);
  const step = Math.max(1, Math.floor(samples.length / barCount));
  const peaks: number[] = [];
  let maxPeak = 0.001;

  for (let i = 0; i < barCount; i++) {
    const start = i * step;
    const end = Math.min(samples.length, start + step);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const abs = Math.abs(samples[j]);
      if (abs > peak) peak = abs;
    }
    if (peak > maxPeak) maxPeak = peak;
    peaks.push(peak);
  }
  return peaks.map((p) => Math.max(0.06, Math.min(1, p / maxPeak)));
}

export function estimateNarrationSeconds(text: string, speed = 1.0): number {
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  if (words === 0) return 0;
  const wpm = 148 * Math.max(0.5, Math.min(2.0, speed));
  return Math.max(1, Math.round((words / wpm) * 60));
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function shareAudioBlob(blob: Blob, filename: string, title: string): Promise<boolean> {
  try {
    const file = new File([blob], filename, { type: blob.type || 'audio/wav' });
    if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      await navigator.share({ title, files: [file] });
      return true;
    }
  } catch {
    // User cancelled or unsupported
  }
  return false;
}
