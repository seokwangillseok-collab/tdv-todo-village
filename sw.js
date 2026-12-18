const CACHE_NAME = 'todo-village-pwa-v10';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/vendor/three.min.js',
  './js/auth-accounts.js',
  './js/sim-engine.js',
  './js/buildings-pack-a.js',
  './js/buildings-pack-b.js',
  './js/buildings-pack-c.js',
  './js/buildings-pack-d.js',
  './js/buildings-pack-landmarks.js',
  './js/buildings-pack-rural.js',
  './js/buildings-pack-e1-medieval.js',
  './js/buildings-pack-e2-renaissance.js',
  './js/buildings-pack-e3-modern.js',
  './js/buildings-pack-landmarks-2.js',
  './js/foundation-renderer.js',
  './js/audio-bgm.js',
  './js/ui-app.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './assets/textures/grass_meadow.png',
  './assets/textures/road_brick.png',
  './assets/textures/road_cobble.png',
  './assets/textures/road_marble.png',
  './assets/textures/roof_mansard.png',
  './assets/textures/roof_terracotta.png',
  './assets/textures/wall_brick.png',
  './assets/textures/wall_haussmann.png',
  './assets/textures/wall_medieval.png',
  './assets/textures/wall_renaissance.png'
];

function isCacheFirstAsset(pathname) {
  return (
    pathname.indexOf('/assets/textures/') !== -1 ||
    pathname.indexOf('/js/vendor/') !== -1 ||
    pathname.indexOf('/icons/') !== -1
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isCacheFirstAsset(url.pathname)) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first with cache fallback for HTML/JS/CSS and app shell
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            return caches.match('./index.html').then((idx) => idx || caches.match('./'));
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
