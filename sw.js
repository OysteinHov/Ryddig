// Gjør at appen åpner selv uten nett. Henter alltid nyeste versjon når det er nett.
const CACHE = 'ryddig-v25';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'effects.js', 'epic.js', 'cozy.js', 'jul.js', 'sync.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // Bare appens egne filer og Firebase-koden (gstatic) lagres for bruk uten nett.
  // Selve delingen med Firebase går rett til nettet og skal ikke lagres her.
  const host = new URL(e.request.url).host;
  if (host !== self.location.host && host !== 'www.gstatic.com') return;
  e.respondWith(
    fetch(e.request)
      .then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
