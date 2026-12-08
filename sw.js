
const CACHE = 'reset-v2.1';

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      cache.addAll([
        './',
        './index.html',
        './icon.png',
        './body.js',
        './anatomy.png'
      ].map(url => new Request(url, {
        cache: 'reload'
      })))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith('reset-') && key !== CACHE
        ).map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith(
    self.registration.scope
  )) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);

    try {
      const response = await fetch(event.request);

      if (response.ok) {
        try {
          await cache.put(
            event.request,
            response.clone()
          );
        } catch (error) {
          console.warn(error);
        }
      }

      return response;
    } catch {
      const cached = await cache.match(event.request);
      if (cached) return cached;

      if (event.request.mode === 'navigate') {
        return await cache.match('./index.html')
          || Response.error();
      }

      return Response.error();
    }
  })());
});
