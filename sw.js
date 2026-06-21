// Tiny offline cache so the game works without a connection once visited.
// Bump CACHE when assets change to refresh clients.
const CACHE = 'shir-english-v1';
const ASSETS = [
  '.',
  'index.html',
  'manifest.webmanifest',
  'styles/base.css',
  'styles/theme.css',
  'js/app.js',
  'js/menu.js',
  'js/game.js',
  'js/engine.js',
  'js/data.js',
  'js/storage.js',
  'js/config.js',
  'js/splash.js',
  'assets/art/unicorn.svg',
  'assets/art/rainbow.svg',
  'assets/fonts/rubik.ttf',
  'assets/fonts/fredoka.ttf',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => hit))
  );
});
