// Offline support + updates. The cache name follows the app version in js/config.js,
// so raising the version there is all that is needed to roll out an update.
importScripts('js/config.js');
const CACHE = 'purohit-sathi-' + ((self.PS_CONFIG && self.PS_CONFIG.version) || '0');
const FILES = [
  './', './index.html', './client.html', './list.html', './js/view.js', './js/speak.js', './manifest.webmanifest',
  './css/app.css', './fonts/NotoSansOriya-Bold.ttf',
  './js/config.js', './js/license-public-key.js', './js/common.js', './js/lists.js', './js/data.js', './js/content.js', './js/qr.js', './js/cards.js',
  './js/panji.js', './js/store.js', './js/license.js', './js/docs.js', './js/lock.js', './js/app.js', './js/more.js', './js/money.js', './js/greet.js', './js/extra.js',
  './img/maa.jpg', './img/ganesh.jpg', './img/om.png', './img/swastik.png', './img/kalash.png',
  './img/maa-dakhinakali.jpg', './img/suka-open.webp', './img/suka-half.webp', './img/suka-pray.webp', './img/suka-closed.webp', './audio/suka-greeting.mp3', './img/om-gold.png', './img/bg-puri.jpg', './img/bg-konark.jpg', './img/bg-lotus.jpg', './img/bg-havan.jpg',
  './icons/purohit-192.png', './icons/purohit-512.png', './icons/purohit-maskable-512.png'
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Pictures, sounds, icons and fonts: show the saved copy at once (no waiting for the internet), refresh it quietly.
  if (/\/(img|audio|icons|fonts)\//.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => {
      const net = fetch(e.request).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
        return res;
      }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // App code: always ask GitHub for the newest file (cheap if unchanged). Offline: use the saved copy.
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
