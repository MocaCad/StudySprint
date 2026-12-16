// Study Sprint offline shell.
// - API calls always go to the network (never cached), so progress is never stale.
// - Page navigations are network-first, falling back to the cached app shell when offline.
// - Built assets (hashed file names) are cache-first.
const CACHE = 'study-sprint-v11';
const STATE = 'study-sprint-state';
const SHELL = ['./', './manifest.webmanifest', './favicon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE && key !== STATE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;
  // the online question feed changes every day: always ask the network (the app keeps its own copy)
  if (url.pathname.includes('/feed/')) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put('./', copy));
          return response;
        })
        .catch(() => caches.match('./')),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    })),
  );
});

// ───────────────────── reminders (installed web app) ─────────────────────
// The page writes its reminder settings and last study day to the state cache. Where the browser
// supports periodic background sync, this wakes up a few times a day and nudges if today's study
// isn't done yet and the reminder time has passed.

const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

async function remindIfDue() {
  const cache = await caches.open(STATE);
  const res = await cache.match('state.json');
  if (!res) return;
  const s = await res.json();
  if (!s.enabled) return;
  const now = new Date();
  const today = dayKey(now);
  if (s.studiedDay === today) return;
  const [h, m] = String(s.time || '17:00').split(':').map(Number);
  if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
  const sent = await cache.match('notified.txt');
  if (sent && (await sent.text()) === today) return;
  await cache.put('notified.txt', new Response(today));
  const streak = s.studiedDay === dayKey(new Date(now.getTime() - 864e5)) ? s.streak : 0;
  const title = streak > 0 ? `🔥 Keep your ${streak}-day streak` : 'Time for today\'s lesson 📚';
  await self.registration.showNotification(title, { body: 'One short lesson is enough for today.', icon: './icon-192.png', badge: './icon-192.png', tag: 'study-sprint', data: { url: './learn' } });
}

self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'study-reminder') event.waitUntil(remindIfDue());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = new URL((event.notification.data && event.notification.data.url) || './learn', self.registration.scope).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const client of list) if ('focus' in client) { client.navigate(target).catch(() => undefined); return client.focus(); }
    return self.clients.openWindow(target);
  }));
});
