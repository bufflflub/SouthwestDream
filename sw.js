
const CACHE_NAME = 'rockmap-cache-v1';
const urlsToCache = [
  './rockhounding_ultimate_map.html',
  './manifest.json'
];

// Install event - cache core HTML and manifest
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(urlsToCache);
    })
  );
});

// Fetch event - Serve from cache first, then network. Cache new map tiles dynamically!
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(response => {
      if (response) {
        return response; // Return locally cached version if offline
      }
      return fetch(event.request).then(networkResponse => {
        // Dynamically cache any USGS or basemap tiles as you pan around the map
        if (event.request.url.includes('basemap.nationalmap.gov') || event.request.url.includes('tile.thunderforest.com')) {
          let responseClone = networkResponse.clone();
          caches.open('rockmap-tiles-cache').then(cache => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      });
    })
  );
});
