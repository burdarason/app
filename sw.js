// Нужен, чтобы телефон предложил «Установить приложение». Хранит только иконку и заставку.
const C = 'burda-v33';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // данные приложения всегда идут напрямую из Google
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
