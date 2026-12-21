// FreeTextToSpeech Web Service Worker — Offline app shell & static asset cache.
// Does NOT cache cross-origin Hugging Face model blobs here (those are cached
// directly by Transformers.js / browser Cache Storage with explicit user control).

const CACHE_VERSION = 'voxstudio-web-v3';
const BASE_PATH = new URL(self.registration.scope).pathname.replace(/\/+$/, '');
const SHELL_URLS = [
  `${BASE_PATH}/`,
  `${BASE_PATH}/studio/`,
  `${BASE_PATH}/favicon.svg`,
  `${BASE_PATH}/manifest.webmanifest`,
  `${BASE_PATH}/brand/voxstudio-mark.svg`,
  `${BASE_PATH}/icons/pwa-192.png`,
  `${BASE_PATH}/icons/pwa-512.png`,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => cache.addAll(SHELL_URLS).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('voxstudio-web-') && key !== CACHE_VERSION)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Only handle same-origin app shell & static assets. Leave Hugging Face / GitHub API / GA4 untouched.
  if (url.origin !== self.location.origin) return;

  // Skip large media streaming range requests so video/audio seeking behaves natively.
  if (req.headers.has('range') || url.pathname.endsWith('.mp4')) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((cached) => {
            if (cached) return cached;
            if (url.pathname.includes('/studio')) {
              return caches.match(`${BASE_PATH}/studio/`);
            }
            return caches.match(`${BASE_PATH}/`);
          })
        )
    );
    return;
  }

  // Cache-first for hashed JS/CSS/font assets & icons
  if (
    url.pathname.includes('/assets/') ||
    url.pathname.includes('/icons/') ||
    url.pathname.includes('/brand/') ||
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.png')
  ) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        });
      })
    );
  }
});
