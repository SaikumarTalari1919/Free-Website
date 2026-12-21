export type PerformanceModeId = 'accelerated' | 'compatibility' | 'low-memory';
export type OsFamily = 'Windows' | 'macOS' | 'iOS' | 'Android' | 'Linux' | 'ChromeOS' | 'Other';
export type DeviceCategory = 'mobile' | 'tablet' | 'desktop';

export interface DeviceCapabilities {
  hasWebGpuApi: boolean;
  hasWebGpuAdapter: boolean;
  webGpuAdapterInfo: string;
  hasWasm: boolean;
  crossOriginIsolated: boolean;
  hasWebSpeech: boolean;
  hasIndexedDb: boolean;
  hasCacheStorage: boolean;
  hasServiceWorker: boolean;
  hasShareFiles: boolean;
  deviceMemoryGb: number | null;
  hardwareConcurrency: number | null;
  storageQuotaMb: number | null;
  storageUsageMb: number | null;
  isStandalone: boolean;
  isSafari: boolean;
  osFamily: OsFamily;
  deviceCategory: DeviceCategory;
  recommendedMode: PerformanceModeId;
  notes: string[];
}

export interface PerformanceModeMeta {
  id: PerformanceModeId;
  label: string;
  device: 'webgpu' | 'wasm';
  dtype: 'fp32' | 'fp16' | 'q8';
  estimatedSizeLabel: string;
  estimatedSizeMb: number;
  description: string;
}

export const PERFORMANCE_MODES: Record<PerformanceModeId, PerformanceModeMeta> = {
  accelerated: {
    id: 'accelerated',
    label: 'Accelerated (WebGPU)',
    device: 'webgpu',
    dtype: 'fp32',
    estimatedSizeLabel: '~311 MB model + ~0.5 MB per voice',
    estimatedSizeMb: 311,
    description:
      'Uses your GPU via WebGPU for faster synthesis on compatible desktops. Falls back automatically to Compatibility mode if initialization fails.',
  },
  compatibility: {
    id: 'compatibility',
    label: 'Compatibility (WASM q8)',
    device: 'wasm',
    dtype: 'q8',
    estimatedSizeLabel: '~88 MB model + ~0.5 MB per voice',
    estimatedSizeMb: 88,
    description:
      'Runs quantized WebAssembly on CPU. Works on most modern desktops and higher-RAM mobile devices, even without cross-origin isolation.',
  },
  'low-memory': {
    id: 'low-memory',
    label: 'Low-Memory (WASM q8 sequential)',
    device: 'wasm',
    dtype: 'q8',
    estimatedSizeLabel: '~88 MB model + ~0.5 MB per voice',
    estimatedSizeMb: 88,
    description:
      'Uses single-threaded quantized WebAssembly with shorter sentence chunks and immediate buffer release for phones, tablets, and low-RAM PCs.',
  },
};

function detectOsFamily(): OsFamily {
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  if (/CrOS/i.test(ua)) return 'ChromeOS';
  if (/Android/i.test(ua)) return 'Android';
  if (/iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return 'iOS';
  if (/Mac/i.test(ua) || /Mac/i.test(platform)) return 'macOS';
  if (/Win/i.test(ua) || /Win/i.test(platform)) return 'Windows';
  if (/Linux/i.test(ua)) return 'Linux';
  return 'Other';
}

function detectDeviceCategory(os: OsFamily): DeviceCategory {
  const ua = navigator.userAgent || '';
  if (os === 'iOS') {
    return /iPad/i.test(ua) || navigator.maxTouchPoints > 1 && !/iPhone|iPod/i.test(ua) ? 'tablet' : 'mobile';
  }
  if (os === 'Android') {
    return /Mobile/i.test(ua) ? 'mobile' : 'tablet';
  }
  if (window.innerWidth < 768 && navigator.maxTouchPoints > 0) return 'mobile';
  return 'desktop';
}

export async function detectDeviceCapabilities(): Promise<DeviceCapabilities> {
  const osFamily = detectOsFamily();
  const deviceCategory = detectDeviceCategory(osFamily);
  const ua = navigator.userAgent || '';
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua);

  const hasWasm = typeof WebAssembly === 'object' && typeof WebAssembly.instantiate === 'function';
  const crossOriginIsolated = Boolean(window.crossOriginIsolated);
  const hasWebSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  const hasIndexedDb = typeof indexedDB !== 'undefined';
  const hasCacheStorage = typeof caches !== 'undefined';
  const hasServiceWorker = 'serviceWorker' in navigator;

  let hasShareFiles = false;
  try {
    const testFile = new File([''], 't.wav', { type: 'audio/wav' });
    hasShareFiles = Boolean(navigator.canShare && navigator.canShare({ files: [testFile] }));
  } catch {
    hasShareFiles = false;
  }

  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  const deviceMemoryGb = typeof navWithMem.deviceMemory === 'number' ? navWithMem.deviceMemory : null;
  const hardwareConcurrency =
    typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null;

  let hasWebGpuApi = false;
  let hasWebGpuAdapter = false;
  let webGpuAdapterInfo = 'Unavailable';

  const navGpu = navigator as Navigator & {
    gpu?: {
      requestAdapter: () => Promise<{ info?: { description?: string; vendor?: string; architecture?: string } } | null>;
    };
  };

  if (navGpu.gpu && typeof navGpu.gpu.requestAdapter === 'function') {
    hasWebGpuApi = true;
    try {
      const adapter = await navGpu.gpu.requestAdapter();
      if (adapter) {
        hasWebGpuAdapter = true;
        const info = adapter.info;
        webGpuAdapterInfo =
          info?.description || info?.vendor || info?.architecture || 'WebGPU adapter available';
      } else {
        webGpuAdapterInfo = 'No WebGPU adapter returned';
      }
    } catch {
      webGpuAdapterInfo = 'WebGPU adapter check failed';
    }
  }

  let storageQuotaMb: number | null = null;
  let storageUsageMb: number | null = null;
  if (navigator.storage && typeof navigator.storage.estimate === 'function') {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.quota === 'number') storageQuotaMb = Math.round(est.quota / (1024 * 1024));
      if (typeof est.usage === 'number') storageUsageMb = Math.round(est.usage / (1024 * 1024));
    } catch {
      // Ignore estimate errors
    }
  }

  const isStandalone =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

  const notes: string[] = [];
  if (!hasWasm) notes.push('WebAssembly is unavailable in this browser — local AI Voice cannot run.');
  if (!crossOriginIsolated) {
    notes.push('Single-thread WebAssembly mode will be used (standard static hosting without COOP/COEP headers).');
  }
  if (deviceCategory !== 'desktop') {
    notes.push('Mobile/tablet detected — Low-Memory or Compatibility mode is recommended to conserve data and RAM.');
  }
  if (isSafari && osFamily === 'iOS') {
    notes.push('iOS Safari limits tab memory aggressively. Keep scripts short when using AI Voice mode.');
  }
  if (storageQuotaMb !== null && storageQuotaMb < 500) {
    notes.push(`Limited browser storage quota reported (~${storageQuotaMb} MB).`);
  }

  let recommendedMode: PerformanceModeId = 'compatibility';
  if (deviceCategory !== 'desktop' || (deviceMemoryGb !== null && deviceMemoryGb <= 4)) {
    recommendedMode = 'low-memory';
  } else if (hasWebGpuAdapter && (deviceMemoryGb === null || deviceMemoryGb >= 8)) {
    recommendedMode = 'accelerated';
  }

  return {
    hasWebGpuApi,
    hasWebGpuAdapter,
    webGpuAdapterInfo,
    hasWasm,
    crossOriginIsolated,
    hasWebSpeech,
    hasIndexedDb,
    hasCacheStorage,
    hasServiceWorker,
    hasShareFiles,
    deviceMemoryGb,
    hardwareConcurrency,
    storageQuotaMb,
    storageUsageMb,
    isStandalone,
    isSafari,
    osFamily,
    deviceCategory,
    recommendedMode,
    notes,
  };
}
