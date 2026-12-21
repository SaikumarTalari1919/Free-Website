/**
 * Consent-based, privacy-respecting Google Analytics 4 (free standard tier) integration.
 *
 * - Completely disabled when VITE_GA_MEASUREMENT_ID is unset.
 * - Never loads gtag.js until the user explicitly grants analytics consent.
 * - Excludes localhost, development builds, and automated webdriver sessions.
 * - Sends ONLY coarse metadata — never scripts, audio, personal names, emails, or raw errors.
 */

export type AnalyticsEventName =
  // General website events
  | 'page_view'
  | 'studio_opened'
  | 'demo_played'
  | 'github_clicked'
  | 'documentation_opened'
  | 'feedback_clicked'
  // Instant Voice events
  | 'instant_voice_started'
  | 'instant_voice_completed'
  | 'instant_voice_failed'
  // AI Voice events
  | 'ai_studio_opened'
  | 'model_download_started'
  | 'model_download_completed'
  | 'model_download_failed'
  | 'model_cache_used'
  | 'ai_generation_started'
  | 'ai_generation_completed'
  | 'ai_generation_failed'
  | 'paragraph_generated'
  | 'full_script_generated'
  | 'audio_export_initiated'
  // Desktop events
  | 'desktop_download_clicked'
  | 'portable_download_clicked'
  | 'desktop_demo_played'
  // PWA events
  | 'install_prompt_shown'
  | 'pwa_installed'
  | 'standalone_app_opened'
  | 'offline_mode_used';

export type ConsentState = 'granted' | 'denied' | 'unset';

const CONSENT_KEY = 'voxstudio_analytics_consent_v1';
const MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID ?? '').trim();

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let scriptLoaded = false;
const sentDedupeKeys = new Set<string>();

export function isAnalyticsConfigured(): boolean {
  return Boolean(MEASUREMENT_ID && /^G-[A-Z0-9]+$/i.test(MEASUREMENT_ID));
}

function isAutomatedOrDev(): boolean {
  if (import.meta.env.DEV) return true;
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '::1') return true;
  if (navigator.webdriver) return true;
  return false;
}

export function getAnalyticsConsent(): ConsentState {
  try {
    const val = window.localStorage.getItem(CONSENT_KEY);
    if (val === 'granted' || val === 'denied') return val;
  } catch {
    // ignore storage access issues
  }
  return 'unset';
}

function loadGtag(): void {
  if (scriptLoaded || !isAnalyticsConfigured() || isAutomatedOrDev()) return;
  scriptLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // Google tag expects an Arguments object for each queued command.
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    anonymize_ip: true,
    send_page_view: false, // Controlled explicitly per SPA route in Layout.tsx
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function setAnalyticsConsent(state: 'granted' | 'denied'): void {
  try {
    window.localStorage.setItem(CONSENT_KEY, state);
  } catch {
    // ignore
  }
  if (state === 'granted' && getAnalyticsConsent() === 'granted') {
    loadGtag();
  }
  window.dispatchEvent(new CustomEvent('voxstudio:consent-change', { detail: state }));
}

export function initAnalyticsIfConsented(): void {
  if (getAnalyticsConsent() === 'granted' && isAnalyticsConfigured() && !isAutomatedOrDev()) {
    loadGtag();
  }
}

export function bucketDurationMs(ms: number): string {
  if (ms < 1000) return '<1s';
  if (ms < 3000) return '1-3s';
  if (ms < 10000) return '3-10s';
  if (ms < 30000) return '10-30s';
  return '>30s';
}

export function bucketAudioSec(sec: number): string {
  if (sec < 5) return '<5s';
  if (sec < 15) return '5-15s';
  if (sec < 45) return '15-45s';
  if (sec < 120) return '45-120s';
  return '>120s';
}

export function bucketInputLength(chars: number): string {
  if (chars <= 50) return '1-50';
  if (chars <= 200) return '51-200';
  if (chars <= 600) return '201-600';
  if (chars <= 1500) return '601-1500';
  return '>1500';
}

export interface CoarseEventParams {
  page_path?: string;
  voice_mode?: 'instant' | 'ai' | 'desktop';
  device_category?: string;
  os_family?: string;
  inference_engine?: string;
  model_precision?: string;
  generation_duration_range?: string;
  input_length_range?: string;
  audio_duration_range?: string;
  outcome?: 'success' | 'failure' | 'cancelled';
  failure_category?: string;
  format?: 'wav';
  source_location?: string;
}

export function trackEvent(
  eventName: AnalyticsEventName,
  params: CoarseEventParams = {},
  dedupeKey?: string
): void {
  if (!isAnalyticsConfigured() || isAutomatedOrDev() || getAnalyticsConsent() !== 'granted') return;
  if (dedupeKey) {
    if (sentDedupeKeys.has(dedupeKey)) return;
    sentDedupeKeys.add(dedupeKey);
  }

  if (!window.gtag) loadGtag();
  window.gtag?.('event', eventName, params);
}

// Re-evaluate only the currently mounted view on opt-in. Never replay past actions.
export function observeView(report: () => void): () => void {
  let reported = false;
  const update = () => {
    if (reported || getAnalyticsConsent() !== 'granted') return;
    reported = true;
    report();
  };
  window.addEventListener('voxstudio:consent-change', update);
  update();
  return () => window.removeEventListener('voxstudio:consent-change', update);
}
