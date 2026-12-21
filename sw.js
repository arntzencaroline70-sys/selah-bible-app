/* ============================================================================
   sw.js — Selah Service Worker
   Network-first for App Shell while online (so updates show immediately on
   one refresh), with instant offline cache fallback when disconnected.
   API routes (/api/*) always bypass the cache so Wi-Fi sync stays fresh.
   ============================================================================ */
const CACHE_NAME = 'selah-shell-v41';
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
  './js/voice-nav.js',
  './js/kids-stories-fr.js',
  './js/kids-stories-ro.js',
  './js/kids-stories-zh.js',
  './js/kids-stories.js',
  './js/qr.js',
  './js/app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/bible-app.ico',
  './icons/hope-baptist-logo.jpg'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        APP_SHELL.map(function (url) {
          return fetch(new Request(url, { cache: 'reload' })).then(function (res) {
            if (res && res.ok) return cache.put(url, res);
          }).catch(function () {
            return cache.add(url).catch(function () {});
          });
        })
      );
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

  // Same-origin App Shell: network-first (fresh immediately online) with instant cache fallback offline
  event.respondWith(
    fetch(new Request(req, { cache: 'no-cache' })).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE_NAME).then(function (cache) {
          cache.put(req, clone);
        });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (cached) {
        return cached || caches.match('./index.html');
      });
    })
  );
});
