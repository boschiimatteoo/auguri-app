// Service worker: salva sul telefono tutto ciÃ² che la scena usa, cosÃ¬ funziona anche offline.
const CACHE = 'auguri-v3';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((chiavi) => Promise.all(chiavi.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Prima la copia salvata; intanto si aggiorna in silenzio dalla rete.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const salvata = await cache.match(e.request, { ignoreSearch: true });
      const dallaRete = fetch(e.request)
        .then((r) => { if (r && (r.ok || r.type === 'opaque')) cache.put(e.request, r.clone()); return r; })
        .catch(() => salvata);
      return salvata || dallaRete;
    })
  );
});

