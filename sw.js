// Tiny offline cache so the game works without a connection once visited.
// Bump CACHE when assets change to refresh clients.
const CACHE = 'shir-english-v2';
const ASSETS = [
  '.',
  'index.html',
  'manifest.webmanifest',
  'styles/base.css',
  'styles/theme.css',
  'js/app.js',
  'js/menu.js',
  'js/memorize.js',
  'js/exam.js',
  'js/engine.js',
  'js/data.js',
  'js/storage.js',
  'js/config.js',
  'js/splash.js',
  'assets/art/unicorn.svg',
  'assets/art/rainbow.svg',
  'assets/fonts/rubik.ttf',
  'assets/fonts/fredoka.ttf',
  // English audio (tools/render-audio.mjs) — keep in sync with js/data.js
  'assets/sound/where-do-you-live.mp3',
  'assets/sound/i-live-in.mp3',
  'assets/sound/how-old-are-you.mp3',
  'assets/sound/i-m-years-old.mp3',
  'assets/sound/do-you-have.mp3',
  'assets/sound/i-have.mp3',
  'assets/sound/i-don-t-have.mp3',
  'assets/sound/house.mp3',
  'assets/sound/new.mp3',
  'assets/sound/friend.mp3',
  'assets/sound/grade.mp3',
  'assets/sound/town.mp3',
  'assets/sound/school.mp3',
  'assets/sound/teacher.mp3',
  'assets/sound/talk.mp3',
  'assets/sound/family.mp3',
  'assets/sound/bird.mp3',
  'assets/sound/fly.mp3',
  'assets/sound/english.mp3',
  'assets/sound/lesson.mp3',
  'assets/sound/want.mp3',
  'assets/sound/nice.mp3',
  'assets/sound/board.mp3',
  'assets/sound/eraser.mp3',
  'assets/sound/need.mp3',
  'assets/sound/chair.mp3',
  'assets/sound/notebook.mp3',
  'assets/sound/thanks.mp3',
  'assets/sound/homework.mp3',
  'assets/sound/lunch.mp3',
  'assets/sound/brother.mp3',
  'assets/sound/sister.mp3',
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
