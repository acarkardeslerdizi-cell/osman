// Dosyaları telefonda saklar: internet varsa yenisini alır, yoksa saklananı açar.
const NAME = 'm11-v2';
const FILES = ['./', 'icerik.bin', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('m11-') && k !== NAME).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const store = (key, res) => {
  if (res.ok) { const copy = res.clone(); caches.open(NAME).then(c => c.put(key, copy)); }
  return res;
};

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;
  const own = new URL(request.url).origin === location.origin;
  const key = request.mode === 'navigate' ? './' : request;
  e.respondWith(own
    ? fetch(request).then(r => store(key, r)).catch(async () => (await caches.match(key)) || Response.error())
    : caches.match(request).then(hit => hit || fetch(request).then(r => store(request, r))));
});