// Offline-Speicher der App. Mit Internet kommt immer die neueste Version, ohne Internet die gespeicherte.
// Die Version nur erhöhen, wenn Dateien dazukommen oder wegfallen.
const V = 'notizen-v10';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest',
  'icons/notizen-180.png', 'icons/notizen-192.png', 'icons/notizen-512.png', 'icons/notizen.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== V && k !== 'notizen-ocr-1').map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Texterkennung (Ordner ocr/): grosse Dateien, die sich nie ändern. Einmal laden, dann immer aus dem Speicher.
  if (url.pathname.includes('/ocr/')) {
    e.respondWith(caches.open('notizen-ocr-1').then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res;
    }));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(V);
    try {
      const res = await Promise.race([
        fetch(req.url, { cache: 'no-cache' }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('langsam')), 4000))
      ]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      return (await cache.match(req, { ignoreSearch: true }))
        || (req.mode === 'navigate' ? await cache.match('index.html') : null)
        || new Response('', { status: 504 });
    }
  })());
});
