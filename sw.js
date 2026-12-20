/* ============================================================================
   sw.js — Selah Service Worker
   Caches the entire app shell for instant offline launches on desktop & phone.
   API routes (/api/*) always bypass the cache so Wi-Fi sync stays fresh.
   ============================================================================ */
const CACHE_NAME = 'selah-shell-v26';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/bible-data.js',
  './js/reading-plan.js',
  './js/bible-api.js',
  './js/storage-sync.js',
  './js/i18n.js',
  './js/audio-reader.js',
  './js/kids-stories.js',
  './js/qr.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/bible-app.ico'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(APP_SHELL);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never cache local sync API routes
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    return;
  }

  // External Bible API calls: let app handle via IndexedDB + network
  if (url.origin !== self.location.origin) {
    return;
  }

  // Same-origin App Shell: cache-first, updating in background
  event.respondWith(
    caches.match(req).then(function (cached) {
      const networkFetch = fetch(req).then(function (res) {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(req, clone);
          });
        }
        return res;
      }).catch(function () {
        return cached;
      });

      return cached || networkFetch;
    })
  );
});
