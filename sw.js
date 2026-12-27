const CACHE_NAME = 'good-time-game-box-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './games.js',
  './app.js',
  './manifest.json',
  './assets/easy-math-cover.jpg',
  './assets/picture-pair-find-cover.jpg',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (key) { return key !== CACHE_NAME; })
          .map(function (key) { return caches.delete(key); })
      );
    })
  );
  self.clients.claim();
});

function shouldBypassHttpCache(request) {
  const dest = request.destination;
  if (dest === 'document' || dest === 'script' || dest === 'style' || dest === 'manifest') {
    return true;
  }
  try {
    const url = new URL(request.url);
    return /\.(html|js|css|json)$/i.test(url.pathname) || url.pathname.endsWith('/');
  } catch (err) {
    return false;
  }
}

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;

  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  // 網路優先並主動向伺服器確認最新版，離線時自動退回快取
  const networkPromise = shouldBypassHttpCache(event.request)
    ? fetch(event.request.url, { cache: 'no-cache', credentials: 'same-origin' })
    : fetch(event.request);

  event.respondWith(
    networkPromise
      .then(function (response) {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, clone);
          });
        }
        return response;
      })
      .catch(function () {
        return caches.match(event.request, { ignoreSearch: true });
      })
  );
});
