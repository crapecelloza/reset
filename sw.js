
/*
 * RESET 3.4 — Offline System
 * Obsidian Software Works
 * © 2026 Obsidian Software Works
 */

const CACHE = 'reset-v3.4.1';

const ASSETS = [
  './',
  './index.html',
  './icon.png',
  './theme.css',
  './habits.js',
  './upgrade.js',
  './polish.js',
  './cloud.js',
  './sync.js',
  './admin.js',
  './admin-users.js',
  './admin-log.js',
  './announcements.js',
  './features.js',
  './catalog-cloud.js',
  './feedback.js',

  // RESET RPG
  './rpg.css',
  './rpg-items.js',
  './rpg.js',
  './rpg-admin.js',
  './premium.js'
  './rpg-theme.js',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(
        ASSETS.map(url =>
          new Request(url, {cache:'reload'})
        )
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key =>
          key.startsWith('reset-') &&
          key !== CACHE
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
      const cached = await cache.match(
        event.request
      );

      if (cached) return cached;

      if (event.request.mode === 'navigate') {
        return await cache.match('./index.html')
          || Response.error();
      }

      return Response.error();
    }
  })());
});
