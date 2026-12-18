// Нужен, чтобы телефон предложил «Установить приложение», и чтобы показывать уведомления о заказах. Хранит только иконку и заставку.
const C = 'burda-v37';
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(['./', 'index.html', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'])).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return; // данные приложения всегда идут напрямую из Google
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});

// Уведомление пришло (даже если приложение закрыто)
self.addEventListener('push', e => {
  let d = {};
  try { const j = e.data ? e.data.json() : {}; d = j.data || j.notification || j; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const show = self.registration.showNotification(d.title || 'Бурда Расон', {
    body: d.body || '', icon: 'icon-192.png', tag: d.tag || undefined, renotify: !!d.tag,
    vibrate: [200, 100, 200], data: { url: d.url || self.registration.scope }
  });
  // если приложение открыто — пусть сразу обновит заказы
  const tell = self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.forEach(c => c.postMessage({ br: 'sw', do: 'refresh' })));
  e.waitUntil(Promise.all([show, tell]));
});

// Нажали на уведомление — открыть приложение
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    for (const c of l) if (c.url.indexOf(self.registration.scope) === 0 && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
