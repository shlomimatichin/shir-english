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
  // cache:'reload' skips the HTTP cache so a new version never mixes with stale files
  const reqs = ASSETS.map((url) => new Request(url, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(reqs)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

// Safari plays audio via Range requests and rejects a full 200 — answer with a 206 slice.
async function rangeResponse(range, cached) {
  const buf = await cached.arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const size = buf.byteLength;
  let start = m[1] ? Number(m[1]) : 0;
  let end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; } // suffix range
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': cached.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const range = e.request.headers.get('Range');
  e.respondWith(
    caches.match(e.request).then((hit) => {
      if (hit && range) return rangeResponse(range, hit);
      if (hit) return hit;
      return fetch(e.request).then((res) => {
        if (res.status === 200 && !range) { // never cache errors or partial responses
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
