const APP_CACHE_NAME = 'todo-village-pwa-v19';
const CACHE_NAME = APP_CACHE_NAME;
const STATIC_ASSETS_CACHE = 'tdv-static-assets-v3';
const APP_FETCH_TIMEOUT_MS = 2500;
const PRECACHE_BATCH_SIZE = 4;

const APP_SHELL_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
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
  './js/buildings-pack-oldtown.js',
  './js/graphics-fx.js',
  './js/foundation-renderer.js',
  './js/audio-bgm.js',
  './js/ui-app.js'
];

// Only core JS bundle + PWA icons are eagerly cached during install.
// Device-specific .jpg textures (/assets/textures/ or /assets/textures/mobile/) are cached lazily on first fetch.
const STATIC_ASSET_URLS = [
  './js/vendor/three.min.js',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

const PRECACHE_URLS = APP_SHELL_URLS.concat(STATIC_ASSET_URLS);

function isCacheFirstAsset(pathname) {
  return (
    pathname.indexOf('/assets/textures/') !== -1 ||
    pathname.indexOf('/js/vendor/') !== -1 ||
    pathname.indexOf('/icons/') !== -1
  );
}

function cacheInBatches(urls, batchSize, fn) {
  const size = Math.max(1, Number(batchSize) || 4);
  let chain = Promise.resolve();
  for (let i = 0; i < urls.length; i += size) {
    const batch = urls.slice(i, i + size);
    chain = chain.then(() => Promise.all(batch.map((url) => fn(url))));
  }
  return chain;
}

function fetchWithTimeout(req, timeoutMs) {
  const fetchReq = req.mode === 'navigate'
    ? new Request(req.url, { method: 'GET', credentials: 'same-origin', redirect: 'follow' })
    : req;

  if (typeof AbortController === 'undefined') {
    return fetch(fetchReq);
  }

  const controller = new AbortController();
  const timerId = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(fetchReq, { signal: controller.signal }).then(
    (res) => {
      clearTimeout(timerId);
      return res;
    },
    (err) => {
      clearTimeout(timerId);
      throw err;
    }
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(APP_CACHE_NAME)
      .then((appCache) =>
        cacheInBatches(APP_SHELL_URLS, PRECACHE_BATCH_SIZE, (url) =>
          fetch(new Request(url, { cache: 'reload' }))
            .then((res) => (res && res.ok ? appCache.put(url, res) : null))
            .catch(() => appCache.add(url).catch(() => null))
        )
      )
      .then(() => caches.open(STATIC_ASSETS_CACHE))
      .then((staticCache) =>
        cacheInBatches(STATIC_ASSET_URLS, PRECACHE_BATCH_SIZE, (url) =>
          staticCache.match(url).then((hit) => {
            if (hit) return hit;
            return fetch(new Request(url, { cache: 'reload' }))
              .then((res) => (res && res.ok ? staticCache.put(url, res) : null))
              .catch(() => staticCache.add(url).catch(() => null));
          })
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const keepCaches = new Set([APP_CACHE_NAME, STATIC_ASSETS_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !keepCaches.has(key))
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
  if (url.origin !== self.location.origin) return;

  if (isCacheFirstAsset(url.pathname)) {
    event.respondWith(
      caches.open(STATIC_ASSETS_CACHE).then((staticCache) =>
        staticCache.match(req).then((cached) => {
          if (cached) return cached;
          return caches.match(req).then((anyCached) => {
            if (anyCached) return anyCached;
            return fetch(req)
              .then((res) => {
                if (res && res.ok) {
                  const copy = res.clone();
                  event.waitUntil(staticCache.put(req, copy).catch(() => null));
                }
                return res;
              })
              .catch(() => new Response('Offline', { status: 503, statusText: 'Offline' }));
          });
        })
      )
    );
    return;
  }

  // Network-first with 2.5s AbortController timeout & immediate cache fallback for app shell
  event.respondWith(
    fetchWithTimeout(req, APP_FETCH_TIMEOUT_MS)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          event.waitUntil(
            caches.open(APP_CACHE_NAME)
              .then((cache) => cache.put(req, copy))
              .catch(() => null)
          );
        }
        return res;
      })
      .catch(() =>
        caches.open(APP_CACHE_NAME).then((appCache) =>
          appCache.match(req).then((cached) => {
            if (cached) return cached;
            return caches.match(req).then((anyCached) => {
              if (anyCached) return anyCached;
              if (req.mode === 'navigate') {
                return appCache.match('./index.html')
                  .then((idx) => idx || appCache.match('./'))
                  .then((fallback) => fallback || caches.match('./index.html'))
                  .then((fallback2) => fallback2 || caches.match('./'))
                  .then((fallback3) => fallback3 || new Response('Offline', { status: 503, statusText: 'Offline' }));
              }
              return new Response('Offline', { status: 503, statusText: 'Offline' });
            });
          })
        )
      )
  );
});
