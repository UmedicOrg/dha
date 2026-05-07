// Service Worker for Newari E-Book App
const CACHE_NAME = 'newari-ebook-v1';
const URLS_TO_CACHE = [
  './',
  './index.html',
  './about.html',
  './offline.html',
  './style.css',
  './script.js',
  './manifest.json',
  './dhaB/index.html',
  './dhaB/style.css',
  './dhaB/script.js',
  './nyakhin/index.html',
  './nyakhin/style.css',
  './nyakhin/script.js'
];

// Install event - cache resources
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(URLS_TO_CACHE).catch(err => {
          console.warn('Some resources failed to cache:', err);
          // Don't fail the install if some resources can't be cached
          return cache.addAll(URLS_TO_CACHE.filter(url => !url.includes('http')));
        });
      })
  );
  self.skipWaiting();
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', event => {
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }

  // For navigation requests, attempt network, fallback to cache/offline
  if (event.request.mode === 'navigate' || (event.request.headers && event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html'))) {
    event.respondWith(
      fetch(event.request).then(response => {
        // Cache successful navigation responses
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        return response;
      }).catch(() => caches.match('./index.html').then(r => r || caches.match('./offline.html')))
    );
    return;
  }

  // For other requests, try cache first, then network, then offline fallback
  event.respondWith(
    caches.match(event.request).then(response => {
      if (response) return response;
      return fetch(event.request).then(networkResponse => {
        if (!networkResponse || networkResponse.status !== 200) return networkResponse;
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseToCache));
        return networkResponse;
      }).catch(() => caches.match('./offline.html'));
    })
  );
});
