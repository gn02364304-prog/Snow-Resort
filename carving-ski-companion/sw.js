const CACHE_NAME = 'carving-ski-companion-v1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './css/styles.css',
  './js/data-resorts.js',
  './js/data-skills.js',
  './js/weather.js',
  './js/tracker.js',
  './js/app.js',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  // 氣象與搜尋 API 走網路優先，靜態介面走快取優先確保山區秒開
  if (req.url.includes('open-meteo.com')) {
    event.respondWith(
      fetch(req).catch(() => caches.match(req))
    );
    return;
  }
  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
